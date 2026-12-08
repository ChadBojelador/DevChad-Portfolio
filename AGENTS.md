# Repository Guidelines

## Project Structure & Module Organization

The repository root is the application; run every command from it. The Vite/React client lives in `src/`: `App.jsx` holds the page shell, the hash-based detail pages (`#product-stories`, `#early-chapters`), the GInsights `storyFeature` and the detail-page copy; the home-page sections are in `Components/MinimalHome.jsx`; reusable UI is in `Components/`; project and early-chapter content is in `data/portfolioData.js`; shared styles are in `Styles/`, with most page styles in `App.css`. Images and the GInsights prototype are served from `public/`. The portfolio assistant backend is a FastAPI app in `api/` (`main.py`, with `index.py` and `[...path].py` as Vercel entrypoints) and `api/schema.sql` for Supabase. Chatbot facts live in `knowledge/*.json` and are loaded into Supabase by `scripts/ingest_portfolio.py`.

## Build, Test, and Development Commands

- `npm install` installs the locked dependencies.
- `npm run dev` starts the Vite development server; it proxies `/api` to `http://127.0.0.1:8000`.
- `npm run dev:api` starts the FastAPI chat service on port 8000 using `.env`.
- `npm run build` creates the production bundle.
- `npm run preview` serves the built bundle locally for a final check.
- `npm run lint` runs ESLint across the project.

Inspect `package.json` before adding a new script; keep tooling consistent with the existing Vite, plain CSS and ESLint setup. Python dependencies are in the root `requirements.txt`, which Vercel also uses.

## Coding Style & Naming Conventions

Use JavaScript/JSX with two-space indentation, semicolons, and single quotes where the surrounding file does. Name React components and component files in PascalCase (`ProjectPanel.jsx`); use camelCase for utilities and data modules (`chatContext.js`). Keep component-specific CSS close to the existing `src/Styles/` convention and avoid duplicating shared styling. Prefer small, focused components and data-driven rendering over repeated markup.

## Testing Guidelines

The Python code (`api/`, `scripts/`, `evals/`) has offline pytest tests in `tests/`; run `python -m pytest` after changing it. The frontend has no automated tests. At minimum, run `npm run lint` and `npm run build` before submitting changes. Manually verify responsive behavior and affected routes with `npm run dev`. Add Python tests to `tests/`. If adding frontend tests, place them beside the feature and use descriptive names such as `Navigation.test.jsx`.

## Commit & Pull Request Guidelines

Keep commits focused and use short, imperative subjects, for example `Add certificate filter` or `Fix chat API fallback`. Pull requests should explain the user-visible change, note configuration or API impacts, link relevant issues, and include screenshots or a short recording for UI changes. Never commit secrets: keep local values in `.env` (ignored by git) and list new variable names in `.env.example`.

## Portfolio Product Brief

Build a personal, single-page portfolio for Chad, positioned for AI Engineer roles. The primary audience is recruiters. The experience should quickly establish Chad's focus on full-stack AI applications, then make About, Projects, and early-career Experience easy to scan.

### Experience Direction

- Offer light and dark themes and persist the user's choice. On load, use the saved choice first, then the system's light/dark setting (`prefers-color-scheme`), and fall back to dark.
- The visual language is minimal: white paper and black ink (inverted in the dark theme), one typeface (Schibsted Grotesk), generous whitespace, a plain text header, and one periwinkle highlighter (`--mark`). The one memorable element is a soft shape that morphs (`Components/Blob.jsx`): it frames Chad's photo in the hero and shows each project's picture in Selected work. Keep everything else quiet; no glass, gradients or shadows.
- Keep animation to the shape morph and the single hero load sequence; no per-section scroll reveals. Respect `prefers-reduced-motion`.
- Design mobile-first and verify every section, navigation control, and interaction at narrow viewport widths.
- The hero shows Chad's photo (`public/profile/`); the supplied mascot appears in the chat assistant. Do not invent new mascot assets or character designs.
- Visitors land directly on the portfolio. There is no welcome screen, music or sound effects.

### Required Sections

Implement the portfolio as one scrolling page with anchored navigation:

1. Hero - Chad's photo, then his full name as the headline, `profile.role` ("AI Engineer") under it, then `profile.heroLine` in grey ("I also do freelance work, building web apps and AI tools."), then the recruiter-facing calls to action.
   Home-page order after the hero: About (the bio sentence), Services, Projects, Early wins (only timeline items whose `highlight.showOnHome` is true, with a Full journey link), What I use, Contact. The nav links are About, Services, Projects and Contact, from `src/data/navigation.js`.
2. About - short professional bio plus an easy-to-scan tools/technology list.
3. Projects - data-driven cards that support a title, summary, stack, image, GitHub link, live demo, and optional case-study link. Leave clear placeholder states until project information is supplied.
4. Experience - early-career timeline or cards for hackathons and certifications. Do not fabricate employers, achievements, dates, or credentials.
5. Contact - LinkedIn, GitHub, and email links. Use placeholders or omit individual links until their real destinations are provided.

### Portfolio Assistant (chat)

- The chat UI is `src/Components/PortfolioAssistant.jsx`. It posts to `/api/chat` (or `VITE_CHAT_API_URL` when set) and reads a server-sent event stream.
- `api/main.py` embeds the question with Gemini, retrieves matching records from Supabase pgvector through the `match_portfolio_knowledge` function, and streams a Gemini answer. It also applies guardrails (`api/_guardrails.py`), rate limits (`api/_rate_limit.py`) and caching.
- All model and database calls stay server-side. Credentials live only in environment variables (see `.env.example`); never expose keys in the Vite client bundle.
- When portfolio content changes, update `knowledge/*.json` to match and rerun `python scripts/ingest_portfolio.py`.
- Facts the assistant may state come only from `knowledge/`. Add a fact there only when it is already on the site or Chad has confirmed it. When you add or change a fact, add or update a case in `evals/cases.json`.
- Run `pytest` after changing `api/` or `scripts/`. See the README for how a question is answered and how to run the evals.

### Delivery Checks

- Preserve the existing Vite/React stack and current project conventions.
- Keep portfolio content in editable data modules where appropriate rather than hard-coding repeated cards.
- Test keyboard navigation, visible focus states, color contrast, theme switching, and responsive layouts before delivery.
