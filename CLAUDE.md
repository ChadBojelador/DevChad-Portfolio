# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

AGENTS.md (imported above) is the main reference for commands, structure, conventions, the product brief and the chat assistant. The notes below cover things it doesn't spell out.

## Running locally

- Full stack: run `npm run dev:api` (FastAPI on :8000, needs `.env` from `.env.example`) in one terminal and `npm run dev` in another. Vite proxies `/api` to the API. Without the API, the site still works, but chat requests fail.
- Python deps: `python -m pip install -r requirements.txt`. The root file is the only one, and Vercel uses it.

## Tests and evals

- **Frontend:** no tests. `npm run lint` and `npm run build` are the gate, and CI doesn't run either, so run them locally.
- **Python:** `python -m pytest` runs offline and needs no keys. pytest isn't in `requirements.txt`; install it with `python -m pip install pytest`. Single test: `python -m pytest tests/test_guardrails.py::test_blocks_clear_attacks`.
- **Evals:** `python evals/run_evals.py` sends the questions in `evals/cases.json` to a running API and calls live Gemini and Supabase. Use `--only edu-school,inject-prompt` for a few cases. Start the API with `CHAT_RATE_LIMIT_MAX_REQUESTS=1000` and `CHAT_ANSWER_CACHE_TTL_SECONDS=0`, or rate limits and cached answers will skew the results.
- **CI** (`.github/workflows/assistant.yml`) runs pytest, then the evals if the repository secrets are set.

## Architecture notes

- **No router.** `getActivePage()` in `src/App.jsx` maps `window.location.hash` to `home` / `productStories` / `earlyChapters` through `detailPageHashes`. Navigation uses `history.pushState` plus a `hashchange` listener. Section anchors on the home page scroll with `smoothScrollTo`, which respects reduced motion. Section ids and nav order come from `src/data/navigation.js`.
- **Docked hero.** From 901px wide, the hero docks into a sidebar on scroll, which shifts the content. Scroll to sections through `scrollToSection`, which docks first and then measures; a plain `scrollIntoView` lands in the wrong place.
- **Content sources.** Project and early-chapter content comes from `src/data/portfolioData.js`. Section copy and display options come from `createDefaultPresentation()` in `App.jsx`, combined by `createDefaultPortfolioContent()`. Nothing is edited at runtime.
- **Browser storage.** Theme goes in `localStorage` (`chad-portfolio-theme`). The welcome-screen and audio choices go in `sessionStorage`, which is how "once per session" is enforced. Any deep link (a hash other than `#top`) also skips the welcome screen. Chat history is in `sessionStorage` too. Wrap new storage access in try/catch, as `getInitialTheme()` does; the welcome and audio code in `App.jsx` doesn't yet.
- **Two copies of facts.** The UI reads `portfolioData.js`; the chatbot reads `knowledge/*.json` after `scripts/ingest_portfolio.py` loads it into Supabase. They aren't linked, so any change to portfolio facts has to go into both, followed by a re-ingest.
- **Ingest deletes.** `scripts/ingest_portfolio.py` makes Supabase match `knowledge/`, including deleting rows whose record is gone. Rows are keyed by type plus slug (or title). Preview with `--dry-run`, which still needs the `.env` credentials.
- **Chat stream contract.** `/api/chat` sends `recommendations`, `sources`, `delta`, `guardrail`, `error` and `done` events. `PortfolioAssistant.jsx` and `evals/run_evals.py` both parse them, so change all three together.
- **Prompt leak check.** `PROMPT_CANARIES` in `api/main.py` holds phrases copied from the prompt text. If you reword the prompt, update them, or the leak check silently stops matching.
- **Vercel API entrypoints.** `api/index.py` and `api/[...path].py` only re-export `app` from `api/main.py`. Put routes in `main.py`.
- **Embedding dimension.** It's fixed at 1536 to match the pgvector column in `api/schema.sql`. Changing `GEMINI_EMBEDDING_DIMENSIONS` requires a schema change and a full re-ingest.
- **Styling is plain CSS** (no Tailwind or shadcn). Most page styles are in `src/App.css`; shared component styles are in `src/Styles/`.
