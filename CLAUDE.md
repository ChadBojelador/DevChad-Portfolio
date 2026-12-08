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

- **No router.** `getActivePage()` in `src/App.jsx` maps `window.location.hash` to `home` / `productStories` / `earlyChapters` through `detailPageHashes`. Navigation uses `history.pushState` plus `hashchange` and `popstate` listeners. Section anchors on the home page scroll with `smoothScrollTo`, which respects reduced motion. Section ids and nav order come from `src/data/navigation.js`.
- **Docked hero.** From 901px wide, the hero docks into a sidebar on scroll, which shifts the content. Scroll to sections through `scrollToSection`, which docks first and then measures; a plain `scrollIntoView` lands in the wrong place. It only works while the home page is showing; from a detail page, use `navigateToSection`.
- **Content sources.** Profile, skills, contact links, projects and the early-chapters timeline come from `src/data/portfolioData.js`. Fields left empty there (`resumeUrl`, `date`) are hidden on the site. Two things live elsewhere: GInsights, the first featured project, is `storyFeature` in `createDefaultPresentation()` (`App.jsx`), not in the `projects` array; and the About, Highlights and Contact headings and copy are written directly in `src/Components/HomeSections.jsx`. Highlights cards are the timeline items that have a `highlight` field, sorted by `rank`, up to four.
- **Reveal animations.** `.scroll-reveal` elements and `.reveal-item`s start at `opacity: 0`. An effect in `App.jsx` adds `.is-revealed` to `.scroll-reveal` and `.reveal-group` elements as they scroll into view; `.reveal-item`s inside them follow, staggered by `--reveal-index`. It queries the DOM once, when the home page mounts, so anything using these classes on a detail page, or added later, can stay invisible.
- **Smooth scrolling.** `src/utils/smoothScroll.js` eases mouse-wheel and nav scrolling. Move the page with its `smoothScrollTo` (`immediate: true` to jump); a plain `window.scrollTo` gets overridden while a scroll is still easing.
- **Browser storage.** Theme goes in `localStorage` (`chad-portfolio-theme`). Chat history is in `sessionStorage`. Wrap storage access in try/catch, as `getInitialTheme()` does. An inline script in `index.html` repeats the theme key and logic to avoid a flash on load, so change both together.
- **Two copies of facts.** The UI reads the content sources above; the chatbot reads `knowledge/*.json` after `scripts/ingest_portfolio.py` loads it into Supabase. They aren't linked, so any change to portfolio facts has to go into both, followed by a re-ingest. A running API can keep serving cached answers for up to an hour afterwards; restart it to check locally.
- **Ingest deletes.** `scripts/ingest_portfolio.py` makes Supabase match `knowledge/`, including deleting rows whose record is gone. Rows are keyed by type plus slug (or title). Preview with `--dry-run`, which still needs the `.env` credentials.
- **Chat stream contract.** `/api/chat` sends `recommendations`, `sources`, `delta`, `guardrail`, `error` and `done` events. `PortfolioAssistant.jsx` and `evals/run_evals.py` both parse them, so change all three together.
- **Chat project cards.** A card's link is `metadata.href` in `knowledge/projects.json`, handled by `onNavigateProject` in `App.jsx`. It only acts on `#product-stories` and `#projects`; any other value, including an external URL, does nothing when clicked.
- **Prompt leak check.** `PROMPT_CANARIES` in `api/main.py` holds phrases copied from the prompt text. If you reword the prompt, update them, or the leak check silently stops matching.
- **Vercel API entrypoints.** `api/index.py` and `api/[...path].py` only re-export `app` from `api/main.py`. Put routes in `main.py`.
- **Changing embeddings.** The dimension is fixed at 1536 to match the pgvector column and function in `api/schema.sql`. After changing the embedding model or dimension, delete the existing rows before ingesting: ingest skips records whose text and metadata are unchanged, so it won't re-embed them. Also set `GEMINI_EMBEDDING_*` in the shell when ingesting, because the script reads them before it loads `.env`.
- **Schema changes.** There's no migration tool. Update `api/schema.sql` for new databases and add a dated file to `api/migrations/` for existing ones; both are run by hand in the Supabase SQL editor. The missing vector index is deliberate.
- **Styling is plain CSS** (no Tailwind or shadcn). Most page styles are in `src/App.css`; shared component styles are in `src/Styles/`.
