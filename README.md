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

1. Create a Supabase project and run [api/schema.sql](api/schema.sql) in its SQL editor.
2. Copy `.env.example` to a private `.env` file and fill in the backend values.
3. Install the Python service dependencies: `python -m pip install -r requirements.txt`.
4. Run `python scripts/ingest_portfolio.py` whenever files in `knowledge/` change.
5. Run `npm run dev:api` in a second terminal, then run `npm run dev`.

`knowledge/` is the source of truth for chatbot facts. It uses small, meaningful records instead of embedding pages. Update it alongside portfolio content, then rerun ingestion. The Vite proxy maps the frontend's `/api/chat` requests to FastAPI during local development; set `VITE_CHAT_API_URL` when deploying the API separately.

The Gemini migration retains the existing 1,536-dimension vector schema. Run `python scripts/ingest_portfolio.py` before using chat so the existing OpenAI embeddings are replaced with Gemini embeddings.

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
