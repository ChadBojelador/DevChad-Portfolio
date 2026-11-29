# Chad's Portfolio

Get to know me through an interactive portfolio of my AI projects, team experiences, and the ideas I’m building next.

Built for recruiters and collaborators, this site shares my work as an aspiring AI Engineer through product stories, early-career milestones, and a playful futuristic visual style.

## Highlights

- A welcome screen, shown once per browser session, with optional background music and light/dark mode
- Responsive single-page portfolio with About, Projects, Early Chapters, and Contact sections
- Interactive GInsights project story with a walkthrough and testable prototype
- Early Chapters roadmap for IThink, hackathons, competitions, and industry connections
- Subtle glassmorphism and motion that respects reduced-motion settings
- A streaming semantic portfolio assistant backed by FastAPI, Gemini, and Supabase pgvector

## Built with

- React
- Vite
- GSAP
- OGL
- CSS

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal.

## Portfolio assistant setup

The chat is deliberately server-side: browser code never receives Gemini or Supabase credentials.

1. Create a Supabase project and run [api/schema.sql](api/schema.sql) in its SQL editor. On an existing database, also run the files in [api/migrations/](api/migrations/).
2. Copy `.env.example` to a private `.env` file and fill in the backend values.
3. Install the Python service dependencies: `python -m pip install -r requirements.txt`.
4. Run `python scripts/ingest_portfolio.py` whenever files in `knowledge/` change (`--dry-run` shows what would change first).
5. Run `npm run dev:api` in a second terminal, then run `npm run dev`.

`knowledge/` is the source of truth for chatbot facts. It uses small, meaningful records instead of embedding pages. Update it alongside portfolio content, then rerun ingestion: the script embeds only new or changed records and deletes rows for records that were removed. Records with `"alwaysInclude": true` in their metadata (Chad's profile) are added to every prompt so basic questions are never answered from an empty context. The Vite proxy maps the frontend's `/api/chat` requests to FastAPI during local development; set `VITE_CHAT_API_URL` when deploying the API separately.

### How a question is answered

1. **Input check** ([api/_guardrails.py](api/_guardrails.py)): clear prompt-injection or secret-extraction attempts get a refusal without calling the model. Patterns look for intent, so honest questions that mention "password" or "phishing" still go through.
2. **Rate limits** ([api/_rate_limit.py](api/_rate_limit.py)): 20 questions per visitor per 10 minutes, plus a daily cap across all visitors to bound spending. With Upstash Redis configured, counters are shared across Vercel instances.
3. **Cache**: a visitor's first question is cached for an hour, and query embeddings for a day.
4. **Retrieval**: the question is embedded with Gemini and matched against `portfolio_knowledge` with pgvector (exact search, no index needed at this size).
5. **Generation**: Gemini 2.5 Flash streams a grounded answer with thinking turned off, so short answers start fast and are never cut off by the thinking budget. The chat shows which records the answer is based on.
6. **Output check**: if the answer starts repeating the hidden instructions, the stream is stopped and replaced with a refusal.

### Tests and evals

- `pytest` runs offline unit tests for the API, guardrails, rate limits and ingest (no keys needed).
- `python evals/run_evals.py` asks the running API the golden questions in [evals/cases.json](evals/cases.json) and checks for correct facts, honest "the portfolio doesn't say" answers, refusals of injection attempts, and off-topic redirects. Set `CHAT_RATE_LIMIT_MAX_REQUESTS=1000` and `CHAT_ANSWER_CACHE_TTL_SECONDS=0` on the local API while running it.
- GitHub Actions runs both on every pull request. The eval job runs only when `GEMINI_API_KEY`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set as repository secrets, and writes a score table to the run summary.

## Scripts

```bash
npm run dev      # Start the development server
npm run lint     # Check source files with ESLint
npm run build    # Create a production build
npm run preview  # Preview the production build locally
```

## Project structure

```text
src/
  Components/  Reusable interface components
  Styles/      Shared component styles
  data/        Project and early-chapter content
  App.jsx      Layout, interactions, and section copy
public/        Images, audio, and project prototype assets
api/           FastAPI portfolio assistant (Vercel functions)
knowledge/     Source facts for the assistant
scripts/       Knowledge ingestion script
```

`.agents/`, `skills-lock.json`, and `.cursor/` hold AI coding-tool settings and are not needed to run the site.

## Notes

Projects, the early-chapters roadmap, and contact links live in `src/data/portfolioData.js`. Section headings and descriptions, including the featured GInsights story, are in `createDefaultPresentation()` in `src/App.jsx`. Update `knowledge/` to match whenever either changes.
