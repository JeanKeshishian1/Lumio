# Lumio

A calm, pastel study app that helps one learner work through the YSMU Biology
and Chemistry curricula: topic explanations, flashcards, calculation practice,
a quiz ladder, spaced review, daily reminders and a streak to keep glowing.

- **Product plan:** [`docs/PLAN.md`](docs/PLAN.md), the source of truth for features and rules.
- **Conventions:** [`CLAUDE.md`](CLAUDE.md), how the code, content, commits and PRs are organised.

## Stack

Next.js (App Router, TypeScript) · Tailwind CSS · Supabase (database and sign-in) ·
Cloudflare Workers via [OpenNext](https://opennext.js.org/cloudflare) · Vitest.

## Getting started

Requires Node.js 22.

```bash
npm install
npm run dev          # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run lint` | ESLint |
| `npm run format` / `format:check` | Prettier write / check |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm test` | Vitest unit tests |
| `npm run content:check` | Validate everything under `content/` (add `-- --require-all` to also require every topic file) |
| `npm run preview` | Build as a Cloudflare Worker and run it locally |
| `npm run deploy` | Build and deploy to Cloudflare |
| `npm run cf-typegen` | Generate types for Cloudflare bindings |

CI runs lint, format check, typecheck, tests, `content:check` and the Cloudflare build on every PR.

## Deploying

The app deploys to Cloudflare Workers. The simplest setup is to connect this
GitHub repository in the Cloudflare dashboard (Workers & Pages → Create →
Import a repository) with build command `npx opennextjs-cloudflare build` and
deploy command `npx opennextjs-cloudflare deploy`, so every push to `main`
deploys automatically.

## Repository layout

```
app/            routes and layouts; globals.css holds the theme tokens
components/      UI components (theme/ has the accent and mode picker)
lib/theme/      color math, theme prefs and their tests
content/        study content: syllabus.json (both PDFs), later topic files and quiz banks
lib/content/    content schema (Zod), ID formats, loaders and the content:check rules
scripts/        dev scripts (content:check)
docs/PLAN.md    product and build plan
.github/        CI workflow and PR template
```

More folders (`lib/domain/`, `supabase/`, `jobs/`)
arrive with the PRs that need them; see the layout in `CLAUDE.md`.
