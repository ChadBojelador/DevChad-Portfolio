# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

AGENTS.md (imported above) is the main reference for commands, structure, conventions, the product brief and the chat assistant. The notes below cover things it doesn't spell out.

## Running locally

- Full stack: run `npm run dev:api` (FastAPI on :8000, needs `.env` from `.env.example`) in one terminal and `npm run dev` in another. Vite proxies `/api` to the API. Without the API, the site still works, but chat requests fail.
- Python deps: `python -m pip install -r requirements.txt`. The root file is the only one, and Vercel uses it.
- There are no automated tests. Lint plus `npm run build` is the gate.

## Architecture notes

- **No router.** `getActivePage()` in `src/App.jsx` maps `window.location.hash` to `home` / `productStories` / `earlyChapters` through `detailPageHashes`. Navigation uses `history.pushState` plus a `hashchange` listener. Section anchors on the home page scroll with `smoothScrollTo`, which respects reduced motion.
- **Content sources.** Project and early-chapter content comes from `src/data/portfolioData.js`. Section copy and display options come from `createDefaultPresentation()` in `App.jsx`, combined by `createDefaultPortfolioContent()`. Nothing is edited at runtime.
- **Browser storage.** Theme goes in `localStorage` (`chad-portfolio-theme`). The welcome-screen and audio choices go in `sessionStorage`, which is how "once per session" is enforced. Wrap storage access in try/catch, as the existing code does.
- **Two copies of facts.** The UI reads `portfolioData.js`; the chatbot reads `knowledge/*.json` after `scripts/ingest_portfolio.py` loads it into Supabase. They aren't linked, so any change to portfolio facts has to go into both, followed by a re-ingest.
- **Vercel API entrypoints.** `api/index.py` and `api/[...path].py` only re-export `app` from `api/main.py`. Put routes in `main.py`.
- **Embedding dimension.** It's fixed at 1536 to match the pgvector column in `api/schema.sql`. Changing `GEMINI_EMBEDDING_DIMENSIONS` requires a schema change and a full re-ingest.
- **Styling is plain CSS** (no Tailwind or shadcn). Most page styles are in `src/App.css`; shared component styles are in `src/Styles/`.
