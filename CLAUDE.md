# CLAUDE.md

Guidance for Claude (and humans) working in this repository.

## What Papatya is

A mobile-first, installable web app that helps **one learner** study two fixed
curricula, YSMU Biology and YSMU Chemistry (129 topics in total), with topic
explanations, flashcards, calculation practice, a quiz ladder, spaced review,
daily push reminders, a streak with automatic freezes, and a light gamification layer.

The full product spec and build phases are in **[`docs/PLAN.md`](docs/PLAN.md)**.
Read it before starting any feature, and update it in the same PR when a
decision changes.

**Name:** the app is called **Papatya** (renamed from Lumio on 2026-12-08). The
repo, the Worker `lumio`, its URL, the Supabase project, old migrations and
localStorage keys (`lumio.*`) keep the old name on purpose; don't rename them
without the owner. The mascot is a pastel line-art
daisy that shares the app's name, Papatya (`components/fun/Mascot.tsx`); it
replaced Lumi the firefly.

## People and where things run

- **The owner** (GitHub `JeanKeshishian1`) runs the project, reviews the work
  and lives in Asia/Beirut. **The learner** is the owner's friend in Norway,
  so the learner's zone is `Europe/Oslo` (the default for `profile.time_zone`).
  Streaks, reminders and the Sunday recap follow the learner's zone, not the
  owner's. The owner keeps a second account for trying the app, with its own
  separate progress and no view of the learner's data; keep that access
  working.
- **The owner pays for nothing.** Free tiers only (Cloudflare Workers Free,
  Supabase Free, Workers AI free allowance). No paid services, no keys to buy.
- **Live app:** Cloudflare Worker `lumio` at `https://lumio.jeangarodk.workers.dev`.
  Workers Builds deploys every merge to `main` (build
  `npx opennextjs-cloudflare build`, deploy `npx opennextjs-cloudflare deploy`).
  Deploy only by merging to `main`, so every deploy carries a commit message;
  never push empty commits. If the live site looks stale, check the Worker's
  Settings → Builds page.
- **Cron:** one Cron Trigger every 5 minutes (`wrangler.jsonc`) runs
  `jobs/close-day` and `jobs/reminders` through `worker.ts`.
- **Hosted Supabase** project (North EU) has every migration applied and sign-ups
  are turned off; only `private.allowed_emails` (owner and learner) can sign
  in. A new migration is not live until the owner runs it on the hosted
  database (SQL editor or `npx supabase db push`): say so in the PR and give
  them the file name. Worker env vars (`SUPABASE_*`, `VAPID_*`) are set as
  Secrets on the Worker; see `.env.example` and the README.
- **The repository is public.** Never commit secrets, emails or personal data.
- **Claude cloud sessions** can't reach `*.workers.dev` or `*.supabase.co`
  (proxy), so they can't check the live site or the hosted database
  directly; ask the owner to try it or run a query. Locally they can run
  `dockerd &` then `npm run db:start` for a full local stack.

## Fixed decisions (don't revisit without the owner)

- **Single learner.** No multi-user, teams, sharing or social features. (The
  one exception, owner's decision 2026-12-10: the weekly recap can be saved
  or sent as a picture through the phone's share sheet; nothing is uploaded.) Still use
  Supabase Auth + RLS so data is private. The owner may keep a second account to
  try the app; only emails in `private.allowed_emails` can sign up. Scheduled
  jobs act per profile, never assume exactly one row.
- **Content is pre-generated and fixed.** Explanations, flashcards, exercises and
  questions are written ahead of time from the YSMU PDFs and committed under
  `content/`. **No AI/LLM calls at runtime**, and no AI SDK dependency in the app.
  There are exactly two exceptions (owner's decisions), both calling
  Cloudflare Workers AI through the Worker's `AI` binding on the **free tier
  only** (10,000 neurons a day shared, no keys, nothing paid), each with a
  daily limit per learner counted before the model is called:
  **Ask Papatya** (2026-12-08), a question box on topic pages
  (`lib/ask/prompt.ts`, `ask_log` table, 30 a day), and **Photo cards**
  (2026-12-10), which turn a photo of the learner's own notes into
  flashcards they check and keep (`lib/photo/cards.ts`, `photo_scans` and
  `photo_cards` tables, 5 photos a day, the photo is never stored). Lessons,
  cards and quizzes stay pre-written; never use AI anywhere else or switch
  to a paid model.
- **Stack:** Next.js (App Router) + TypeScript (strict) + Tailwind CSS + Supabase
  (Postgres, Auth) + Web Push (VAPID). Deployed on **Cloudflare Workers** via the
  OpenNext adapter (`@opennextjs/cloudflare`); scheduled jobs run as Cloudflare
  Cron Triggers in the same Worker. Keep code compatible with the Workers runtime
  (no Node-only APIs without `nodejs_compat`, no filesystem access at runtime).
- **Look:** pastel, soothing, simple, line-art illustrations, light and dark modes,
  learner-selectable accent color.

## Writing style for docs, content and UI copy

- Refer to the user as **"the learner"** in docs and code comments. UI copy speaks
  to them directly as "you". Never assume pronouns.
- Friendly, short, encouraging. No guilt-tripping in reminders or streak messages,
  except in **savage mode** (owner's request, on by default, a switch in Me):
  then Papatya roasts the learner's study habits, swearing allowed. Every
  savage line lives in `content/savage-lines.ts`, grouped by where it shows;
  never put roast text anywhere else. Hard limits for lines Claude writes: no
  slurs, nothing about race, religion, gender, sexuality or other identity,
  nothing about the learner's body or health. Roast the habits, never the
  person. The file itself is the owner's own hand-written work: the owner's
  entries (nicknames included) stay exactly as written, so don't edit, remove
  or flag them.
- Content is English, aimed at a pre-medical entrance exam level.

## Repository layout

```
app/(app)/              signed-in screens: Today (page.tsx), learn, review,
                        progress, me, quick/[id], mystery; nav lives in components/shell/
app/                    root layout, sign-in, auth/confirm, offline, manifest
components/             UI components (ui/ for primitives, feature folders otherwise)
lib/domain/             PURE rule logic: streak, freezes, ladder, review schedule,
                        reminder time picking, XP/levels, progress math, study schedule,
                        weak spots, pace, recap, bloom/costumes, simulator, shame,
                        prank (fake 0%), eggs (dizzy taps, cheat code),
                        boss battles, mystery question, recap share card
lib/learn/, lib/quiz/   learning flow, quiz drawing and grading over content + saved work
lib/content/            content schema (Zod), loaders, registry.ts, check rules
lib/supabase/           clients, generated types
lib/push/               Web Push (VAPID, WebCrypto, no dependencies)
lib/search/, lib/audio/, lib/feel/, lib/notes/, lib/fun/
                        1.1 features: search, read-aloud, vibration, notes, costume
lib/savage/             savage mode: picking and filling lines (words in content/)
lib/ask/                Ask Papatya: prompt, answer reading, Workers AI binding
lib/photo/              photo cards: photo check, vision prompt, reading cards
content/                syllabus.json, PROMPT.md, biology/ and chemistry/ topic files,
                        quizzes/ (ladder banks and section exams), figures/ (SVGs),
                        savage-lines.ts (every savage mode line, owner-edited)
supabase/migrations/    SQL migrations (the only way to change the schema)
jobs/                   Cron Trigger handlers (close-day, reminders); import lib/domain
worker.ts               Worker entry: Next.js fetch handler plus scheduled jobs
scripts/                content:check, vapid:keys
docs/PLAN.md            product and build plan
```

## Conventions

- **Domain logic is pure and tested.** Anything with rules (streak close, freeze
  use, quiz ladder unlocks, review steps 1/3/7, reminder scheduling, XP/levels,
  progress %) lives in `lib/domain/` as pure functions that take `now` and the
  learner's time zone as arguments. Never call `Date.now()` or read the system
  zone inside them. Unit-test them with Vitest, including midnight edges and DST.
- **Time:** store instants in UTC (`timestamptz`); store "learning days" as a
  `local_date` computed in the learner's IANA zone (`profile.time_zone`). Midnight
  always means the learner's midnight. Use `date-fns-tz` (or `Temporal` when stable).
- **IDs are forever.** Topic/question/flashcard IDs (`bio.zoology.t07`,
  `chem.organic.t32.q04`) never change once merged. Retire, don't delete.
- **Theme via tokens.** Colors come only from CSS variables (`--accent`, `--surface`,
  ...) exposed to Tailwind. No hardcoded hex values in components. New colors
  must keep WCAG AA contrast in light and dark mode for every accent preset.
- **Accessibility:** 44px touch targets, labels on every control, keyboard
  support, `prefers-reduced-motion` respected for confetti and animations.
- **Mobile first.** Design at 375px wide first, then scale up.
- **Database:** every change is a new file in `supabase/migrations/`. RLS on
  every table. Generate TypeScript types from the schema; don't hand-write them.
- **Auth:** sign-in runs on the server (server actions, `app/auth/confirm`);
  Supabase settings are runtime env vars, not `NEXT_PUBLIC_`. Use
  `createClient()` from `lib/supabase/server.ts` so queries run as the learner
  under RLS. `middleware.ts` (not `proxy.ts`: OpenNext's Node.js middleware is
  still experimental) refreshes the session and guards every page.
- **Secrets** (Supabase secret key, VAPID private key) only in env vars, never
  committed. Document new env vars in `.env.example`.
- Keep components small; server components by default, client components only
  where interaction needs it.
- **Screens feel instant:** every route folder under `app/(app)/` has a
  `loading.tsx` (using `components/shell/PageSkeleton`), and layouts never
  await data. Add a `loading.tsx` with every new route.
- **Build-time gotcha:** Supabase env vars are absent during `next build`, so
  a page that only reads the session would be prerendered as static. Such
  pages call `await connection()` (from `next/server`) first.
- **Laptops are first-class too:** tab screens go wide on large screens
  (`components/shell/Main.tsx`), inner pages stay narrower; don't render a
  phone column in the middle of a laptop.
- **Silly extras** (PLAN 3.13): the cheat code is `CHEAT_CODE` in
  `lib/domain/eggs.ts` (`tsantsratsa`, the owner's pick on 2026-12-10; any
  letter case works, spaces are ignored), typed in the search box. Change it
  only when the owner asks. The pirate voice was refused. The April 1
  upside-down flip (approved 2026-12-10) must keep its flip-back button.
- **Refused by the owner:** more colour themes beyond the accent picker, and a
  viewer/admin dashboard. Don't propose them again.

## Content workflow

All 129 topics and their quiz banks are written and reviewed. CI runs
`content:check -- --require-all`, so every syllabus topic must keep a file.

1. Syllabus lives in `content/syllabus.json` (extracted from the two PDFs in the
   project files, hand-checked).
2. Write or regenerate one topic file at a time following `content/PROMPT.md`,
   and add new files to `lib/content/registry.ts`.
3. Run `npm run content:check` (schema, ID uniqueness, coverage, answer ranges,
   numeric answers recomputed from each `check` expression, ladder bank sizes).
   It must pass before committing.
4. New files are `review.status: "draft"` until facts and answers are checked;
   only then set `"reviewed"`. Never mark content reviewed without checking it.
5. Each question needs an explanation; choice questions explain each wrong option.

Content details that trip people up:

- Section IDs: `bio.botany`, `bio.zoology`, `bio.body`, `bio.general`,
  `chem.general`, `chem.inorganic`, `chem.organic`. Chemistry keeps the PDF's
  running topic numbers. Quiz bank IDs are `<chapter>.pair1`, `.pair2`,
  `.chapter` and `<section>.exam`.
- The content Markdown reader (`lib/content/markdown.ts`) knows paragraphs,
  flat lists, tables, `**bold**` and `*italic*` only: no nested lists, and no
  paragraph starting with `1.`.
- `check` expressions use plain arithmetic (write `x*x*x`, not `**`).
  Matching questions need at least 3 pairs.

### Fact-checking (reviewed content)

- Check against sources you actually open (OpenStax, IUPAC, NIST, Wikipedia,
  reputable references), not from memory.
- `reviewedBy` names only the sources that were opened, e.g.
  `"Claude (re-checked 2026-12-07 against OpenStax Biology 2e, section 4.3)"`.
  Quiz banks point to the sources of their topics and say numeric answers were
  recomputed.
- Read everything line by line: lesson text, key points, every flashcard, every
  question, every option explanation and every exercise. Cards and questions
  must agree with the corrected lesson text.
- When a school book and a reference disagree, teach what the reference says
  and explain the difference briefly.

### Lesson pictures

- A section may carry `figure: {file, alt, caption?, labels?}`, at most 3 per
  topic, only when seeing it helps. `labels` (4 or more) are the part names
  written on the drawing, for tap-to-name practice; each must match the SVG's
  own `<text>` (content:check verifies).
- Own line-art SVG in `content/figures/<topic-id>.<name>.svg`; colours only via
  the classes in `lib/content/svg.ts`.
- Dark mode shows the same light drawing on a cream panel.

## Commands

```
npm run dev            # local app
npm run lint           # ESLint
npm run format         # Prettier (format:check in CI)
npm run typecheck      # next typegen + tsc --noEmit
npm test               # Vitest unit tests
npm run preview        # build as a Cloudflare Worker and run locally
npm run content:check  # validate content/ (-- --require-all: every topic needs a file)
npm run vapid:keys     # generate a VAPID key pair for push
npm run db:start       # local Supabase (Docker); db:reset applies migrations
npm run db:types       # regenerate lib/supabase/database.types.ts
```

Before opening a PR: lint, format check, typecheck, tests and `content:check`
must pass. CI also builds the Cloudflare Worker.

## Next.js version notes

This is Next.js 16. Read `AGENTS.md` and the guides in `node_modules/next/dist/docs/`
before using an API you're unsure of; some APIs differ from older versions.
`cacheComponents` is off because it hangs on the Workers runtime.

## Working agreements

- Follow the PR roadmap in `docs/PLAN.md` (8.1, 8.2 for version 1.1, 8.3 for the silly extras, 8.4 for 1.2). One feature per PR, small and
  reviewable; link the plan section it implements in the PR body.
- **Branches:** `feat/<short-name>`, `fix/...`, `content/<section>`, `chore/...`, `docs/...`.
  Claude's cloud sessions can only push `claude/...` branches, so their PRs
  use those names.
- **Commits:** Conventional Commits (`feat(scope): ...`, `fix:`, `content:`,
  `chore:`, `docs:`, `test:`). Each commit is one logical step and passes lint,
  typecheck and tests on its own. No "wip" or "fix typo" commits left in a PR;
  tidy them before review.
- **Merging:** rebase and merge, so `main` keeps the clean commit story.
- Keep `README.md` current: what Papatya is, how to run it, where things live.
- If a change alters a rule in `docs/PLAN.md` (streak, ladder, reminders, XP...),
  update the plan in the same PR.
- Don't add dependencies casually; prefer the platform and small libraries.
- **Standing approval from the owner:** Claude may merge its own PRs
  (rebase and merge) once CI is green, then shows the owner the commit
  messages that landed on `main`. Anything that touches production outside
  a merge (hosted database, Cloudflare settings) is the owner's step.
- **`content/savage-lines.ts` is the owner's file.** The owner edits it
  directly on `main`; Claude may add lines when asked but never removes or
  rewrites the owner's own lines.
- Keep this file, `content/PROMPT.md` and `docs/PLAN.md` current: when a rule,
  workflow or layout changes, update them in the same PR. A new Claude on
  another account should be able to pick the project up from these files
  alone.
