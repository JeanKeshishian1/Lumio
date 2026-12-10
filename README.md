# Papatya

_Formerly Lumio. The GitHub repo, the Cloudflare Worker (`lumio`), its
`workers.dev` URL, the Supabase project and saved browser keys (`lumio.*`)
keep the old name, so deploys and links keep working._

A calm, pastel study app that helps one learner work through the YSMU Biology
and Chemistry curricula: topic explanations, flashcards, calculation practice,
a quiz ladder, spaced review, daily reminders and a streak to keep glowing.

Version 1.1 (December 2026) added search, read-aloud audio, notes and
highlights, a daily weak-spot round, a pace check with a catch-up plan, a
Sunday recap, Papatya blooming with levels (and silly costumes), tap-to-name
lesson pictures, a full-subject exam simulator, savage mode (Papatya roasts
your study habits; on by default, off in Me) and Ask Papatya, a question box
on each topic that runs on Cloudflare Workers AI's free tier.

Version 1.2 (December 2026) turns section and mock exams into boss battles
and adds a daily mystery question with bonus XP and photo cards (flashcards
from a photo of your notes, on Workers AI's free tier), and the weekly recap
can be shared as a picture.

- **Product plan:** [`docs/PLAN.md`](docs/PLAN.md), the source of truth for features and rules.
- **Conventions:** [`CLAUDE.md`](CLAUDE.md), how the code, content, commits and PRs are organised.

## Stack

Next.js (App Router, TypeScript) · Tailwind CSS · Supabase (database and sign-in) ·
Cloudflare Workers via [OpenNext](https://opennext.js.org/cloudflare) · Vitest.

## Getting started

Requires Node.js 22. For a local database you also need Docker.

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run db:start             # local Supabase in Docker; prints the URL and keys
npm run dev                  # http://localhost:3000
```

Without the Supabase values the app still runs, with sign-in turned off.
With the local stack, sign-in emails land in Mailpit at http://127.0.0.1:54324.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run lint` | ESLint |
| `npm run format` / `format:check` | Prettier write / check |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm test` | Vitest unit tests |
| `npm run content:check` | Validate everything under `content/` (add `-- --require-all` to also require every topic file) |
| `npm run vapid:keys` | Print a new VAPID key pair for push notifications (once per project) |
| `npm run preview` | Build as a Cloudflare Worker and run it locally |
| `npm run deploy` | Build and deploy to Cloudflare |
| `npm run cf-typegen` | Generate types for Cloudflare bindings |
| `npm run db:start` / `db:stop` | Start / stop the local Supabase stack (Docker) |
| `npm run db:reset` | Recreate the local database from `supabase/migrations/` |
| `npm run db:types` | Regenerate `lib/supabase/database.types.ts` from the local database |

CI runs lint, format check, typecheck, tests, `content:check` and the Cloudflare build on every PR.

## Deploying

The app deploys to Cloudflare Workers. The simplest setup is to connect this
GitHub repository in the Cloudflare dashboard (Workers & Pages → Create →
Import a repository) with build command `npx opennextjs-cloudflare build` and
deploy command `npx opennextjs-cloudflare deploy`, so every push to `main`
deploys automatically.

### Ask Papatya (Workers AI)

Ask Papatya uses the Worker's `AI` binding from `wrangler.jsonc`; there is no
key to set. It only uses a model the Workers Free plan runs, and the app keeps
each learner to 30 questions a day (the `ask_log` table) to stay inside the
free 10,000 neurons a day. Locally, `npm run dev` reaches Workers AI only
after `npx wrangler login` and with `CLOUDFLARE_REMOTE_BINDINGS=on` set;
otherwise the card says Papatya can't answer right now.

Photo cards (Review, Photo cards) use the same binding with a vision model
from the free plan: the learner photographs their notes, the browser shrinks
the photo, and Papatya drafts up to 12 flashcards to check, edit and keep. 5
photos a learner a day (the `photo_scans` table); photos are never stored,
only the kept cards (`photo_cards`).

### Savage mode lines

Everything Papatya says in savage mode is in one file,
[`content/savage-lines.ts`](content/savage-lines.ts), grouped by where it
shows. To add a line, copy one in its group and keep the quotes and the comma.

## Database and sign-in

Papatya uses [Supabase](https://supabase.com) for Postgres and sign-in. There is
one learner, plus the owner's own account for trying things out. A database
trigger only lets the emails in `private.allowed_emails` sign up (if that list
is empty, only the first account). Each account has its own separate progress. Sign-in is by email, with no
password: the email holds a link and a code. The code is for the installed app
on a phone, where tapping a link would open the browser instead of the app.

- Schema changes are new files in `supabase/migrations/`, then `npm run db:reset`
  and `npm run db:types`. Every table has row level security.
- `middleware.ts` keeps the session fresh and sends signed-out visitors to `/sign-in`.

### Setting up the hosted project (once)

1. Create a free project at [supabase.com](https://supabase.com/dashboard).
2. Apply the migrations: `npx supabase login`, `npx supabase link
   --project-ref <ref>`, `npx supabase db push`. (Or paste each file from
   `supabase/migrations/` into the SQL editor, oldest first.)
3. **Authentication → URL Configuration**: Site URL
   `https://lumio.jeangarodk.workers.dev`; redirect URLs
   `https://lumio.jeangarodk.workers.dev/**` and `http://localhost:3000/**`.
4. **Authentication → Emails → SMTP Settings**: set up custom SMTP (Supabase's
   built-in sender only reaches team members and locks the templates). A Gmail
   account with an app password works: host `smtp.gmail.com`, port 465.
   Then, in both the *Magic link* and *Confirm signup*
   templates, set the subject to "Your Papatya sign-in link" and paste the body
   of `supabase/templates/sign-in.html`.
5. **Cloudflare → Workers → lumio → Settings → Variables and Secrets**: add
   `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (type
   *Secret*, so deploys keep them). Redeploy.
6. List who may sign up, in the SQL editor (lower-case emails):
   `insert into private.allowed_emails (email) values ('owner@…'), ('learner@…');`
7. Once both accounts have signed in, in **Authentication → Sign In /
   Providers**, turn off *Allow new users to sign up* (the database lock
   already blocks everyone else; this stops the emails too).

## Repository layout

```
app/            routes and layouts; globals.css holds the theme tokens
  (app)/        the signed-in screens inside the app shell: Today (/), learn
                (learn/[subject] is the syllabus tree, learn/[subject]/[topic]
                a topic page, with flashcards/, exercises/ and quiz/ under it;
                learn/[subject]/ladder/[bank] a pair or chapter quiz,
                exam/[section] a section exam, mock/ a timed mock exam,
                simulator/ the exam simulator with run/ and report/[attempt]),
                search, review (questions/, flashcards/, the mistakes/ notebook,
                weak/ the weak-spot round and notes/ all notes), quick/[id] (the
                one-question screen a reminder opens), progress (recap/ the
                weekly recap), me (settings such as me/appearance,
                me/reminders, me/schedule and me/focus)
  sign-in/      sign-in page, outside the shell (email link at app/auth/confirm)
  offline/      the page the service worker shows without a connection
  manifest.ts   web app manifest, so Papatya can be added to the home screen
components/     UI components (ui/ has primitives such as ProgressBar and GoalRing; learn/
                the syllabus tree; content/ renders content Markdown; flashcards/ the card deck; exercises/ the practice set; quiz/ the quiz runner and question controls; fun/ confetti, the Papatya mascot, streak, level and badges; today/ the Today cards; pomodoro/ the focus timer; search/, audio/ (Listen buttons), feel/ (vibration switch), notes/ (highlights and notes), savage/ (savage mode switch, card and Hall of shame), ask/ (Ask Papatya); progress/ the Progress cards and charts; shell/ has the tab bar, side rail and page
                header; theme/ has the accent and mode picker; pwa/ has the
                service worker registration, the install card, the reminders card and
                the offline note)
public/         sw.js (service worker) and icons/ (icon.svg is the source of
                the app icons; badge.svg of the white notification badge,
                badge-96.png)
lib/theme/      color math, theme prefs and their tests
content/        study content: syllabus.json (both PDFs), PROMPT.md (how topics are written), topic files, quizzes/ (pair, chapter and exam banks), figures/ (lesson pictures), savage-lines.ts (every savage mode line)
lib/content/    content schema (Zod), ID formats, loaders and the content:check rules
scripts/        dev scripts (content:check, vapid:keys)
lib/supabase/   Supabase clients, config, generated database types and queries
lib/auth/       small pure helpers for the sign-in flow
lib/domain/     pure rule logic with tests (progress math, quiz ladder, exams, learning
                days, spaced review, streak and freezes, reminder times, study schedule and daily goal, the focus timer, activity and mistakes summaries, XP, levels and badges, Today's greeting and
                Papatya's mood, weak spots, pace, the weekly recap, bloom stages and costumes, the exam simulator, savage mode's fake achievements, bosses)
lib/learn/      builds the Learn tree from the syllabus and the learner's progress, and loads ladder quizzes, exams and review items
lib/quiz/       grading, drawing and scoring quizzes, checking submitted answers, and
                describing answers for the mistakes notebook
lib/pwa/        install option logic and the browser's install offer
lib/push/       Web Push (encryption and VAPID with WebCrypto) and what the
                notifications card can offer on this device
supabase/       migrations, local config and the sign-in email template
middleware.ts   session refresh and the sign-in redirect
worker.ts       Cloudflare Worker entry: the app plus the Cron Trigger jobs
jobs/           scheduled jobs (close-day closes the streak's finished days,
                reminders plans and sends the daily nudges)
lib/pomodoro/   the running focus timer, saved in the browser
lib/search/     topic search (ranking and snippets) over the committed content
lib/audio/      read-aloud with the browser's speech synthesis
lib/feel/       vibration and praise words for answers
lib/notes/      finding highlighted words in a lesson
lib/fun/        the chosen costume, saved in the browser
lib/savage/     picking and filling savage mode lines (Today, push, recap)
lib/ask/        Ask Papatya's prompt, answer reading and the Workers AI binding
lib/photo/      photo cards: checking the photo, the vision prompt, reading the cards
lib/reminders/  picks the small task a reminder opens and writes its message
docs/PLAN.md    product and build plan
.github/        CI workflow and PR template
```

