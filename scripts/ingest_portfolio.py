"""Embed local knowledge JSON files and sync them into Supabase.

Usage:
    python scripts/ingest_portfolio.py            # sync knowledge/ to Supabase
    python scripts/ingest_portfolio.py --dry-run  # show what would change

Required environment: GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

`knowledge/` is the source of truth. Each run:
- embeds only records that are new or whose text changed (saves Gemini calls),
- upserts them by a stable source key,
- deletes rows whose source record no longer exists, so removed projects stop
  appearing in answers.
"""
import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

import httpx
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
KNOWLEDGE_DIR = ROOT / 'knowledge'
GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta'
EMBEDDING_MODEL = os.getenv('GEMINI_EMBEDDING_MODEL', 'gemini-embedding-001')
EMBEDDING_DIMENSIONS = int(os.getenv('GEMINI_EMBEDDING_DIMENSIONS', '1536'))
TABLE_PATH = '/rest/v1/portfolio_knowledge'


def split_content(content, size=1300, overlap=180):
    """Split only unusually long records; source records remain meaningful chunks by default."""
    if len(content) <= size:
        return [content]
    chunks, start = [], 0
    while start < len(content):
        end = min(len(content), start + size)
        if end < len(content):
            boundary = content.rfind(' ', start, end)
            end = boundary if boundary > start + 400 else end
        chunks.append(content[start:end].strip())
        if end >= len(content):
            break
        start = end - overlap
    return chunks


def load_documents(knowledge_dir=KNOWLEDGE_DIR):
    documents = []
    for path in sorted(knowledge_dir.glob('*.json')):
        loaded = json.loads(path.read_text(encoding='utf-8'))
        documents.extend(loaded if isinstance(loaded, list) else loaded.get('documents', []))
    return documents


def content_hash(row):
    """Hash everything that affects the embedding or the answer context."""
    payload = json.dumps([row['type'], row['title'], row['content'], row['metadata']], sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(payload.encode()).hexdigest()


def build_rows(documents):
    rows, seen = [], set()
    for document in documents:
        for chunk_index, content in enumerate(split_content(document['content'])):
            # Stable keys make reruns idempotent and update a changed source record in place.
            identity = f"{document['type']}:{document.get('slug', document['title'])}:{chunk_index}"
            if identity in seen:
                raise ValueError(f'Duplicate knowledge record: {identity}. Give each record a unique slug.')
            seen.add(identity)
            row = {
                'source_key': hashlib.sha256(identity.encode()).hexdigest(),
                'type': document['type'],
                'title': document['title'],
                'content': content,
                'metadata': dict(document.get('metadata', {})),
            }
            row['metadata']['contentHash'] = content_hash(row)
            rows.append(row)
    return rows


def plan_sync(rows, existing):
    """Return (rows to embed and upsert, source keys to delete).

    `existing` maps source_key -> stored contentHash (or None).
    """
    current_keys = {row['source_key'] for row in rows}
    changed = [row for row in rows if existing.get(row['source_key']) != row['metadata']['contentHash']]
    stale = sorted(key for key in existing if key not in current_keys)
    return changed, stale


def normalize_embedding(values):
    if len(values) != EMBEDDING_DIMENSIONS:
        raise ValueError(f'Gemini returned an embedding with {len(values)} dimensions; expected {EMBEDDING_DIMENSIONS}.')
    magnitude = sum(value * value for value in values) ** 0.5
    if not magnitude:
        raise ValueError('Gemini returned an empty embedding.')
    return [value / magnitude for value in values]


def create_embedding(client, gemini_key, text, title):
    response = client.post(
        f'{GEMINI_API_URL}/models/{EMBEDDING_MODEL}:embedContent',
        headers={'x-goog-api-key': gemini_key, 'Content-Type': 'application/json'},
        json={
            'model': f'models/{EMBEDDING_MODEL}',
            'content': {'parts': [{'text': text}]},
            'taskType': 'RETRIEVAL_DOCUMENT',
            'title': title,
            'outputDimensionality': EMBEDDING_DIMENSIONS,
        },
    )
    response.raise_for_status()
    return normalize_embedding(response.json()['embedding']['values'])


def fetch_existing(client, supabase_url, headers):
    response = client.get(f'{supabase_url}{TABLE_PATH}', headers=headers, params={'select': 'source_key,metadata'})
    response.raise_for_status()
    return {row['source_key']: (row.get('metadata') or {}).get('contentHash') for row in response.json()}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--dry-run', action='store_true', help='Show what would change without calling Gemini or writing to Supabase.')
    args = parser.parse_args(argv)

    load_dotenv(ROOT / '.env')
    gemini_key = os.environ['GEMINI_API_KEY']
    supabase_url = os.environ['SUPABASE_URL'].rstrip('/')
    supabase_key = os.environ['SUPABASE_SERVICE_ROLE_KEY']
    headers = {'apikey': supabase_key, 'Authorization': f'Bearer {supabase_key}', 'Content-Type': 'application/json'}

    rows = build_rows(load_documents())
    if not rows:
        # Refuse to continue: an empty knowledge folder would otherwise delete every row.
        sys.exit('No knowledge records found in knowledge/. Nothing was changed.')

    with httpx.Client(timeout=60) as client:
        existing = fetch_existing(client, supabase_url, headers)
        changed, stale = plan_sync(rows, existing)
        print(f'{len(rows)} records in knowledge/, {len(changed)} new or changed, {len(stale)} to delete.')
        if args.dry_run:
            for row in changed:
                print(f'  would upsert: {row["type"]}: {row["title"]}')
            for key in stale:
                print(f'  would delete: {key[:12]}…')
            return

        for start in range(0, len(changed), 32):
            batch = changed[start:start + 32]
            for row in batch:
                vector = create_embedding(client, gemini_key, row['content'], row['title'])
                row['embedding'] = '[' + ','.join(map(str, vector)) + ']'
            upload = client.post(
                f'{supabase_url}{TABLE_PATH}?on_conflict=source_key',
                headers={**headers, 'Prefer': 'resolution=merge-duplicates'},
                json=batch,
            )
            upload.raise_for_status()
            print(f'Upserted {min(start + len(batch), len(changed))}/{len(changed)} changed records')

        for start in range(0, len(stale), 50):
            keys = stale[start:start + 50]
            removal = client.delete(f'{supabase_url}{TABLE_PATH}', headers=headers, params={'source_key': f'in.({",".join(keys)})'})
            removal.raise_for_status()
        if stale:
            print(f'Deleted {len(stale)} rows whose source record was removed')
        print('Knowledge base is in sync.')


if __name__ == '__main__':
    main()
