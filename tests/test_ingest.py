import json

from scripts import ingest_portfolio as ingest


def test_split_content_terminates_and_covers_text():
    text = ' '.join(f'word{i}' for i in range(800))
    chunks = ingest.split_content(text)
    assert len(chunks) > 1
    assert chunks[0].startswith('word0') and chunks[-1].endswith('word799')


def test_plan_sync_deletes_removed_records_and_skips_unchanged():
    rows = ingest.build_rows([
        {'type': 'project', 'title': 'Kept', 'slug': 'kept', 'content': 'same'},
        {'type': 'project', 'title': 'Edited', 'slug': 'edited', 'content': 'new text'},
    ])
    kept, edited = rows
    existing = {
        kept['source_key']: kept['metadata']['contentHash'],
        edited['source_key']: 'old-hash',
        'removed-project-key': 'whatever',
    }
    changed, stale = ingest.plan_sync(rows, existing)
    assert [row['title'] for row in changed] == ['Edited']
    assert stale == ['removed-project-key']


def test_duplicate_slugs_are_rejected():
    docs = [{'type': 'project', 'title': 'A', 'slug': 'x', 'content': 'a'}, {'type': 'project', 'title': 'B', 'slug': 'x', 'content': 'b'}]
    try:
        ingest.build_rows(docs)
    except ValueError as error:
        assert 'Duplicate' in str(error)
    else:
        raise AssertionError('expected a duplicate error')


def test_knowledge_files_are_valid():
    documents = ingest.load_documents()
    rows = ingest.build_rows(documents)
    assert len(rows) >= 10
    for document in documents:
        assert {'type', 'title', 'slug', 'content'} <= document.keys()
    text = json.dumps(documents).casefold()
    assert 'pasyentrack' not in text
    assert any((d.get('metadata') or {}).get('alwaysInclude') for d in documents)
