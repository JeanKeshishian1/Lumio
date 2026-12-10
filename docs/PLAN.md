# Papatya: product and build plan

Papatya is a mobile-first, installable web app that helps one learner work through
two fixed curricula (YSMU Biology and YSMU Chemistry) with explanations, practice,
a quiz ladder, spaced review and daily nudges. It should feel soothing, light and fun.

Status: plan only. No app code yet. See `CLAUDE.md` for conventions.

---

## 1. Decisions already made

| Topic | Decision |
|---|---|
| Users | One learner, plus the owner's own account to try the app (separate progress, no access to the learner's data). No multi-tenant features, no social features. |
| Content | Generated from the two YSMU PDFs **ahead of time**, reviewed, committed to the repo and kept fixed. No live AI calls at runtime, except Ask Papatya and photo cards on Workers AI's free tier (3.12, 3.14). |
| Stack | Next.js (App Router, TypeScript) + Tailwind CSS + Supabase (Postgres, Auth). Deployed on Cloudflare Workers with the OpenNext adapter (`@opennextjs/cloudflare`); scheduled jobs use Cloudflare Cron Triggers. Installable PWA with Web Push. |
| Look | Pastel, soothing, simple, line-illustration style. Light and dark modes. Learner-selectable accent color. |

Why this stack: Next.js gives a fast PWA with static topic pages; Supabase gives
Postgres and auth without running our own server; Cloudflare Workers (the
owner's usual host) serves the app and runs the scheduled jobs (reminders and
the midnight streak check) with Cron Triggers. Content lives in the repo, so it is
versioned and reviewable, and the database only stores the learner's progress.

---

## 2. Curriculum structure

The PDFs list topics grouped into sections. Papatya uses this hierarchy:

```
Subject (material)   Biology | Chemistry
└─ Section           e.g. "Zoology", "Organic chemistry"
   └─ Chapter        a run of ~3 consecutive topics inside a section (Papatya-defined)
      └─ Topic       one numbered line from the PDF
         └─ Subtopic optional, from the PDF's bullet points
```

| Subject | Section | Topics |
|---|---|---|
| Biology | Botany | 2 |
| Biology | Zoology | 13 |
| Biology | Structure and function of the human body | 14 (several with bullet subtopics) |
| Biology | General Biology | 59 |
| Chemistry | General chemistry | 12 |
| Chemistry | Inorganic chemistry | 13 |
| Chemistry | Organic chemistry | 16 (t26 to t41) |
| **Total** | | **129 topics** (88 Biology, 41 Chemistry) |

**Chapters.** The PDFs have no chapter level, so Papatya splits every section into
chapters of 3 consecutive topics. If a section leaves a remainder of 1, that topic
joins the previous chapter (chapter of 4). A remainder of 2 forms its own chapter
of 2. Botany (2 topics) is one chapter of 2. Chapters get friendly titles during
content generation (e.g. "Cell organelles").

**IDs.** Stable, human-readable slugs used everywhere (content files, DB rows, URLs):
`bio.zoology.t07`, `chem.organic.t32`, chapter `bio.general.c04`. Topic numbers
follow the PDF numbering within each section. IDs never change once published;
progress depends on them.

---

## 3. Features

### 3.1 Learning a topic
Each topic page has, in order, with a checkbox next to each step:
1. **Explanation**: short sections (300 to 900 words total), headings, key-term
   highlights, diagrams as simple SVG/line art where useful, a "Key points" summary.
   Pictures are few (at most 3 per topic, one per section) and only where
   seeing the thing helps (organs, cells, structures, cycles). They are our
   own line art in `content/figures/`, inlined into the page and colored only
   through the `--fig-*` tokens. They always sit on a light panel, also in
   dark mode, so a heart still looks like a heart; `content:check` rejects scripts, links, ids and hard-coded colors.
   Marked done when the learner scrolls to the end and taps "I've read this".
2. **Flashcards** for the topic (key terms, formulas, structures): 6 to 15 per topic.
3. **Practice exercises** (only for calculation topics, see 3.3).
4. **Topic quiz**: 8 questions drawn from the bank on each try (6 to 10).
   Passed at 70% or more. The server grades the answers again before saving.

A topic is **complete** when its explanation is read, its exercises (if any) are
done, and its topic quiz is passed (flashcards are practice, not a completion step).
Completion fills the checkbox with confetti, once per topic on each device, and
none when the learner prefers reduced motion.

Topics are never hard-locked; the learner can open any topic. The app suggests
the next topic in order.

### 3.2 Quiz ladder
Within each chapter of topics T1, T2, T3:
- After T1: topic quiz (T1).
- After T2: topic quiz (T2) **and** a **pair quiz** (T1 + T2, ~10 questions).
- After T3: topic quiz (T3) **and** a **chapter quiz** (T1 to T3, ~15 questions,
  includes harder "connect the ideas" questions).
- Chapter of 4: pair quizzes after T2 and T4 (T3+T4), chapter quiz after T4 covering all 4.
- Chapter of 2: the pair quiz doubles as the chapter quiz.

On top of the ladder:
- **Section exam** once every chapter in a section is complete (~25 questions,
  drawn from all chapters, weighted to past mistakes).
- **Subject mock exam** covering the **entire subject** (every section), on demand
  from the Progress screen and scheduled weekly in the final review weeks
  (~40 questions, timed, mixing every section's formats).

Ladder quizzes become available when their topic quizzes are passed. A chapter is
complete when all its topics are complete and its chapter quiz is passed (70%).
Quiz questions are drawn from a fixed bank per topic; pair/chapter quizzes use
dedicated cross-topic questions plus a sample from each topic bank, so they
don't just repeat the topic quizzes: up to half the questions come from the
dedicated bank, the rest round-robin from the covered topics' banks. On the
Learn tree each ladder quiz sits right after the topic that completes it, marked
Locked, Open, Passed or Soon (bank not written yet).

Exams are drawn the same way for sections and mocks: up to 40% from questions
the learner last answered wrong (anywhere), up to a quarter from cross-topic
questions (the section's exam, chapter and pair banks), the rest round-robin
over the topics, then shuffled. The section exam sits at the end of its section
on the Learn tree. The mock exam is a card at the end of each subject page: it
opens once 3 topic quizzes of the subject are passed, asks only about topics
whose quiz is passed (so it grows into a whole-subject exam), runs on a
60-minute clock that starts when it opens, and counts questions left when time
runs out as wrong. Mock attempts are saved but don't move progress.

**Question types** (diagram labeling is drawn into quizzes once its figures exist): single choice, multiple select, true/false, matching, ordering
(e.g. stages of mitosis), fill in the blank, numeric (with tolerance and unit),
diagram labeling (tap the part of a line diagram), and short multi-step problems.

**No single exam format.** Each topic gets the mix of types that best tests it,
chosen during content generation and stored in the topic file (`quizFormat`).
Pair, chapter and section quizzes combine the formats of the topics they cover.
Guidelines:

| Kind of topic | Main formats |
|---|---|
| Anatomy and physiology (eye, ear, heart, skeleton, digestion) | diagram labeling, matching structure to function, ordering (e.g. path of blood, path of food) |
| Zoology and botany (phyla, classes) | matching organism to features, single choice, "odd one out" |
| Cell biology and molecular biology | ordering (stages of mitosis/meiosis, transcription → translation), single/multiple choice, fill in the blank |
| Genetics (General Biology t32 to t45) | multi-step cross problems (Punnett-style), numeric ratios and probabilities, single choice on terms |
| Evolution and ecology | scenario-based single choice, matching examples to concepts, true/false with reason |
| General chemistry calculations | numeric problems with units, multi-step problems, single choice on concepts |
| Inorganic chemistry | complete the reaction, matching element/compound to property, preparation methods ordering |
| Organic chemistry | naming (fill in the blank), complete the reaction, identify the isomer, classify compound |

Quizzes are built to teach as well as test: wrong answers show the explanation
right away, go into the mistakes notebook, and come back in spaced review.

Every question has an explanation of why the right answer is right and, for
choice questions, why each wrong option is wrong. Explanations show instantly
after answering.

### 3.3 Calculation practice
Topics flagged `hasCalculations` get 5 to 8 worked exercises before the quiz:
numeric input, unit, tolerance, up to 2 hints, then a step-by-step solution
(shown once solved, on request after a try, or after 3 wrong tries). Typed
numbers accept a comma or dot decimal mark and powers of ten (`6.02×10^23`).
Expected calculation topics include:
- Chemistry: mole and Avogadro's law (t01), relative masses (t02), gas state and
  molar volume (t06), concentration (t07), redox balancing (t09), electrolysis (t10),
  rates and equilibrium (t11), plus mass/yield problems in inorganic and organic topics.
- Biology: genetics problems: monohybrid, test cross, lethal genes, ABO, Rh,
  dihybrid, linked and sex-linked inheritance, gene interactions (General Biology t34 to t45).

The final flags are set during content generation.

### 3.4 Spaced review and mistakes notebook
- Any question answered wrong (anywhere) becomes a **review item** due in 1 day.
- Correct on review moves it 1 → 3 → 7 days. Correct after the 7-day step marks it
  **mastered**. Wrong at any step resets it to 1 day.
- **Mistakes notebook**: every missed question with the learner's answer, the
  correct answer and the explanation, filterable by subject/section/topic, with a
  "mastered" badge once cleared. One tap starts a review of the filtered set.
- **Flashcards** use the same schedule with an "again / got it" choice, then
  extend to 14 and 30 days after mastering so they keep resurfacing lightly.
- How it runs (rules in `lib/domain/review.ts`): a wrong answer in any quiz
  (re)starts its question at 1 day; right answers only move items along inside a
  review session, which is saved as a `review` quiz attempt. A topic's cards join
  review, due the next day, when its deck is first finished; in a review round a
  card counts as known only if it was "got" on the first try. Due days are the
  learner's local dates (`profile.time_zone`).
- Screens: Review shows questions and cards due today and links the notebook
  (`/review/questions`, `/review/flashcards`, `/review/mistakes`). The notebook
  filters by subject and section; "Review these" starts a session with every
  not-yet-mastered question in the filter, due or not (up to 20 at a time).

### 3.5 Daily reminders
- The learner sets a window (default 09:00 to 21:00) and a count (default 3/day).
- Each day just after local midnight, the scheduler picks that many **random
  times** inside the window, at least 90 minutes apart, and stores them.
- A job every 5 minutes sends due reminders as Web Push notifications.
- Each reminder points to one small task, chosen in this order: a due review
  item, the next unread part of today's topic, a calculation exercise, a flashcard.
  Tapping opens a focused one-question screen (`/quick/[id]`).
- **Streak saver**: if nothing counted today by 21:00 local, one extra nudge.
- Nothing is sent outside the window; reminders already handled in-app are skipped.

Note: on iPhone, web push only works once the app is added to the Home Screen
(iOS 16.4+). Onboarding walks the learner through installing first.

Push plumbing (row 22): Web Push is implemented with WebCrypto only
(`lib/push/webpush.ts`: RFC 8291 aes128gcm encryption, checked against the RFC's
example, and RFC 8292 VAPID), so it runs on Workers with no dependency. Keys come
from `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (generate with
`npm run vapid:keys`). Each device that allows notifications is a row in
`push_subscriptions`; devices the push service reports gone are deleted. The
"On this device" card under Me, Reminders (`/me/reminders`) turns them on,
sends a test and turns them off; on iPhone in Safari it explains installing
first.

How reminders run (row 23, rules in `lib/domain/reminders.ts`): one Cron Trigger
every 5 minutes runs `jobs/reminders.ts` for every profile with a push device.
The day's times are picked with a random source seeded by the account and the
local date, so every run of the day agrees on the same times; spare minutes in
the window are spread at random, then the 90 minute gaps are added. A reminder is
skipped (not sent) when the job reaches it more than 30 minutes late, or when the
learner did something counted in the last 60 minutes. The task is picked at send
time (`lib/reminders/task.ts`): a due review question first, else a question from
an "up next" topic. The notification opens `/quick/[id]`, one question with its
explanation; the answer counts for the streak and moves the review item like any
review answer. The streak saver is one extra row at 21:00 (or the next run after
it) when nothing counted today. The learner sets the window and count (0 to 6)
under Me, Reminders (`/me/reminders`).

### 3.6 Streak and freezes
- **Day** = calendar day in the learner's time zone (stored IANA zone, e.g. `Europe/Oslo`).
- A day **counts** when at least one of these happens: read a topic explanation
  section, finish a quiz, finish a review session (5+ items or all due), solve a
  reminder question, or finish an exercise set.
- **Freezes**: 2 per calendar month (learner's time zone). They don't roll over.
- At local midnight the day is closed:
  - counted → streak + 1, day = `active`;
  - not counted, freeze available → freeze used automatically, day = `frozen`,
    streak kept (not increased); the learner sees a gentle "Papatya used a freeze" card;
  - not counted, no freezes → day = `missed`, streak resets to 0.
- The close runs from a cron every 5 minutes and is idempotent (keyed by date). The app
  also runs the same check on open, so a missed cron run can't lose a streak.
- Longest streak is kept for badges.
- How it runs (rules in `lib/domain/streak.ts`): counted days are read from what
  the learner already saves (explanation sections and decks in `step_progress`,
  finished quizzes of every kind in `quiz_attempts`, `exercises_done_at`), turned
  into local dates. A review session always asks every due item (up to 20), so any
  finished one meets "5+ items or all due". The streak starts the day the learner
  first opens Today; earlier days are never held against them. Today's flame
  lights as soon as something counts; the day itself is closed after midnight.

### 3.7 Fun layer
- **XP**: +5 per explanation section read, +10 per correct quiz answer, +20 per
  topic completed, +50 per chapter quiz passed, +100 per section exam passed,
  +5 per review item cleared, +15 per pomodoro finished.
- **Levels**: everyone starts at level 1; level n + 1 needs `round(100 * n^1.5)`
  total XP (100, 283, 520, 800, ...). Level-up animation.
- **Badges** (examples): First topic, First chapter, Section done, Subject done,
  3/7/30/100-day streak, Perfect quiz, 10 mistakes mastered, Night owl, Early bird,
  Calculator (all exercises in a topic without hints), Comeback (streak rebuilt after a miss).
- **Confetti** on checkbox fills, level-ups and badges (respects reduced motion).
- How it runs (`lib/domain/xp.ts`, `lib/domain/badges.ts`): XP and badges are
  worked out from saved work on each visit, never stored as running totals, so
  nothing is counted twice. "Review item cleared" = a right answer in a review
  session (those earn 5, not 10). Chapter quizzes and section exams earn their
  bonus once each. Pair quizzes earn through their answers. "Calculator" waits
  until hint use is saved. Level-ups and new badges are celebrated once per
  device (Today and Me).
- **Mascot "Papatya"**: an original pastel daisy in line-art style that shares the
  app's name (Papatya is Turkish for daisy; until 2026-12-08 the mascot was Lumi the firefly). Moods, first match wins
  (`mascotMood` in `lib/domain/today.ts`, on the learner's clock): fast asleep in a
  nightcap from midnight until 5; sunglasses after a perfect quiz today (score 100%,
  one-question reminders don't count); beaming once today counts; wilting from 18:00
  when nothing is done and there is a streak to lose (or any time savage mode says
  so); wrapped in a blanket the day after a freeze; sleepy otherwise. Party hat on
  badges and level-ups. Appears on Today, results screens and empty states.

### 3.8 Today screen (home)
Inspired by the warm "summary card" reference:
- Date, greeting, mascot, streak flame with freezes left this month.
- Big card: today's topic with progress and "Continue".
- Review card: "N items due" with "Start review".
- Daily goal ring (from exam countdown), XP bar and level.
- Next reminder time, exam countdown chip.
- Built so far (`app/(app)/page.tsx`): date and greeting on the learner's clock,
  Papatya in the mood of the day (`lib/domain/today.ts`), exam countdown chips from
  the profile's exam dates, streak card, an "up next" card per subject (both run in
  parallel), review due card and the level card. Today's goal card (ring and target topics per subject) comes from the study
  schedule (row 24); a chip shows the next reminder still to come today (row 27).

### 3.9 Practical tools
- **Pomodoro**: 25/5 by default (configurable), floating mini-timer on topic pages,
  counts toward XP; optional gentle sound. How it runs (row 25): the timer is a
  saved state in localStorage (`lib/pomodoro/store.ts`, rules in
  `lib/domain/pomodoro.ts`), so it keeps going across pages and reloads; it
  floats on topic pages (and their flashcards, exercises and quiz). A focus
  session that runs to the end is saved once in `pomodoro_sessions` (the server
  checks it really ran that long) and is worth 15 XP; the chime is made with Web
  Audio. Lengths and sound are under Me, Focus timer (`/me/focus`). On topic
  pages the idle timer is a round watch button; tapping it opens a minute
  picker (5 to 120, steps of 5 or typed, starting at the saved focus length)
  and starts a session of that length. The break keeps its saved length.
- **Exam countdown and study plan**: see section 3.10. Shown on Today and Progress.
- **Progress screen**: bars for each subject, section, chapter and topic; a checklist
  view of the whole syllabus; weekly activity chart; mistakes by section.
  How it runs (row 26): a card per subject (percent, topics done, exam countdown,
  pace from the study plan, mock exam); a bar chart of things done on each of the
  last 14 local days (explanation sections, flashcard rounds, exercise sets,
  quizzes and reviews, focus sessions; with a table view); open and mastered
  mistakes per section, each opening the notebook; and the syllabus checklist,
  one fold-out per section down to each topic's tick (`lib/domain/activity.ts`,
  `lib/learn/progress.ts`).
- **Settings**: accent color, light/dark/system, time zone, reminder window and count,
  exam deadlines, weekly study hours, pomodoro lengths, sound on/off.

### 3.10 Study schedule and exam deadlines

The learner works part time, so the default plan assumes a modest weekly load and
follows the PDFs' order from start to end within each subject.

**Weekly time budget (default, editable in Settings):** Monday to Friday 1.5 h,
Saturday 3 h, Sunday 1 h (light day: review and flashcards only, still counts for
the streak). About 11.5 h a week. A lighter holiday week (31 Dec to 7 Jan) runs at half load.

**Effort per topic.** Each topic file carries an `effort` tag that sets its time
estimate (explanation, flashcards, exercises and its quizzes), plus 20% for
spaced review and ladder quizzes:

| Effort | Hours | Typical topics |
|---|---|---|
| light | 1.5 | most of Botany and Zoology, evolution and ecology (Gen. Bio t50 to t59), simple descriptive topics |
| medium | 2 | most Human body topics, cell biology, inorganic chemistry, most organic chemistry |
| heavy | 3 | calculation topics (Gen. chem t01, t03, t06, t07, t09 to t11), genetics problems (Gen. Bio t34 to t45), transcription, translation, mitosis, meiosis, gametogenesis, nervous system, blood, heart, digestion, key organic topics (t26, t27, t29, t32, t38, t41) |

That gives about 187 h for Biology and 95 h for Chemistry before review, roughly
340 h in total.

**Two subjects in parallel.** Every study day works on whichever subject is
further behind its own schedule, so both subjects advance together and finish
together, instead of Chemistry being forgotten while Biology is studied (or the
reverse). Each subject keeps the PDF order: Biology runs Botany → Zoology →
Human body → General Biology; Chemistry runs General → Inorganic → Organic.

**Default timeline (start Monday 7 December 2026):**

| Milestone | Target date |
|---|---|
| Biology: Botany done | 11 Dec 2026 |
| Biology: Zoology done | 4 Jan 2027 |
| Biology: Human body done | 10 Feb 2027 |
| Chemistry: General chemistry done | 13 Feb 2027 |
| Chemistry: Inorganic chemistry done | 10 Apr 2027 |
| Chemistry: Organic chemistry done | 4 Jul 2027 |
| Biology: General Biology done | 5 Jul 2027 |
| Final review weeks: section exams retaken, mock exams, mistakes notebook cleared | 6 Jul to 24 Jul 2027 |
| **Chemistry exam deadline** | **Sat 24 Jul 2027** |
| **Biology exam deadline** | **Sun 25 Jul 2027** |

**What the deadline means.** Each date is the learner's real exam for that
subject, and that exam covers **the whole subject**: every topic in its PDF. So
the final review weeks focus on full-subject practice: a full mock exam per
subject (~40 questions from every section, timed) at least once a week, plus
retaking weak section exams and clearing the mistakes notebook.

**Deadlines are editable.** Each subject's exam date is a deadline the learner
can move earlier or later in Settings at any time. When it moves, the plan is
recomputed from what is left:
- daily targets on Today ("today: finish t14 and 10 review cards") are re-spread
  over the remaining study days, keeping the final review buffer
  (10% of remaining days, at least 7 days);
- if the new date needs more than 1.5× the weekly budget, Papatya shows the hours
  per day it would take and suggests either raising the weekly hours or a later
  date, but still lets the learner keep the earlier date;
- falling behind (or getting ahead) recomputes the same way, with no penalty
  beyond a friendly note.

How it runs (row 24, rules in `lib/domain/schedule.ts`): each topic is planned
at its effort hours plus 20% (topics without a file yet count as medium). A
topic's steps are equal shares of its time, and the explanation's share is split
over its sections, so reading part of it already moves the ring. Each subject
needs a share of every study day until its review weeks: what's left at the
start of today ÷ the study minutes left before them. Today's target per subject
is that share of today's budget, worked out from where the learner stood this
morning, so finishing work fills the ring instead of moving the goal. The target
lists the topics it reaches in PDF order ("Finish", "Work on", or "Done" once
finished). Pace compares work done before today with an even spread of the
budget from the start date (±2% of the subject is on track). Above 1.5× the
weekly budget, Today and the Study plan page show the weekly hours the dates
need; the learner edits exam dates and hours per weekday under Me, Study plan
(`/me/schedule`).

### 3.11 Navigation
Bottom tab bar (mobile) / side rail (desktop): **Today · Learn · Review · Progress · Me**.
- Learn: subject → section → chapter → topic, each with its bar and checkboxes.
- Review: due items, flashcards, mistakes notebook.
- Me: badges, level, settings.

### 3.12 Version 1.1
Features the owner picked after the first release (December 2026), one PR each
(roadmap 8.2). All of them are free to run: no paid services or keys.

- **Search** (row 1.1-1): a search box on Learn opens `/search`, which looks
  through every topic's title, subtopics, explanation, key points and
  flashcards. Every word of the query must appear (a word also matches the
  start of a longer word, so "mito" finds mitochondria); titles and headings
  rank above lesson text. Each hit shows where the topic sits and a snippet with
  the words highlighted, and opens the topic at the matching explanation part.
  Pure ranking in `lib/search/search.ts`; the documents are built from the
  committed content once per Worker instance (`lib/search/docs.ts`). No index
  service and no dependency.
- **Audio mode** (row 1.1-2): lessons and flashcards can be read aloud with
  the voice built into the phone or browser (Web Speech API), so it is free and
  works offline where the device has a local voice. Each topic has "Listen to
  the whole lesson" and a Listen button on every explanation part, with pause,
  stop and a speed chip (0.8× to 1.4×, saved on the device). Flashcards have a
  "Read cards aloud" switch that reads each question, then the answer once the
  card is turned. Text is made speakable first (formulas, arrows, charges and
  tables read in words, `lib/audio/speech.ts`) and read in short pieces, since
  some browsers cut long ones off (`lib/audio/speaker.ts`). Browsers without
  speech simply show no buttons.
- **Smoother feel** (row 1.1-3): each screen's top blocks rise in gently, one
  after another, when a screen opens or its skeleton turns into content (CSS
  only, `#main > *` in `app/globals.css`). Quiz questions slide in; a right
  answer pops with a check mark that draws itself and varied praise ("Spot
  on!"), with "3 in a row" from three right answers on; a wrong one gives a
  soft shake. Exercises get the same pop and shake. On phones that support it
  (Android; iPhones ignore web vibration) answers, flashcard taps and confetti
  give a short buzz (`lib/feel/haptics.ts`); a Vibration switch on Appearance
  turns it off, saved on the device. Reduced motion stops all the movement.
- **Notes and highlights** (row 1.1-4): selecting words in an explanation
  part brings up a bar to Highlight them (a butter marker) or Add a note about
  them; each part also has "Add a note" for a note of its own. Highlights and
  notes are listed under their part (edit, delete, remove highlight) and all
  together under Review, My notes (`/review/notes`), each opening its part.
  A highlight is saved as the marked words, not positions, and found again
  ignoring white space (`lib/notes/highlight.ts`); it is painted with the CSS
  Custom Highlight API, so the lesson's DOM is never changed (browsers without
  it show the words in the list only). Stored in `lesson_notes` (one row per
  highlight or note; RLS: the learner reads and changes only their own).
- **Weak-spot practice** (row 1.1-5): a daily round of 10 questions under
  Review, Weak spots (`/review/weak`), also offered on Today until it is done.
  Up to 6 come from open (not mastered) mistakes, oldest due first; the rest
  come in turn from the 3 weakest topics: topics with at least 4 answered
  topic-quiz questions (over the last 1,000 answers) and under 80% right,
  lowest first. The draw is seeded with the learner's local date, so the round
  stays the same all day and changes at local midnight
  (`lib/domain/weakspots.ts`). It is saved as a review attempt with scope
  `weakspots`, so right answers move mistakes along their 1/3/7-day steps and
  new misses join the notebook. No new table.
- **Pace warning and catch-up plan** (row 1.1-6): when a subject is behind
  its plan (the pace from 3.10) by an hour or more, outside the review weeks,
  Today shows a Pace check card: how far behind it is, when the subject would
  be finished at the pace of the last 14 days (or that little happened
  lately), and a catch-up plan: about N extra minutes on each study day of the
  next 14 days (the gap ÷ the days with a budget, rounded up to 5 min), today's
  goal topics first, and the weak-spot round and flashcards when short on
  time, with a link to change hours or exam dates (`lib/domain/pace.ts`;
  `SubjectPlan` now carries done, expected and recent minutes).
- **Weekly recap** (row 1.1-7): a recap of each Monday-to-Sunday week in the
  learner's zone at Progress, Weekly recap (`/progress/recap`, `?week=` any
  date in an earlier week). It shows a headline (hours, topics finished, days
  that counted) and the change from the week before; study time (plan
  minutes of the steps finished that week, as in 3.10) against the week's
  planned budget; topics finished; quizzes and their average score; focus
  time; the week's streak days; and each subject's progress, pace and exam
  countdown with the catch-up line when behind. By default it shows the week
  ending on the latest Sunday. On Sunday at 19:00 local the reminders job sends
  one notification (reminder kind `recap`, once per Sunday) that opens it, and
  Today links to it from Sunday 19:00 through Monday (`lib/domain/recap.ts`,
  `lib/learn/recap.ts`).
- **Papatya grows** (row 1.1-8): the mascot blooms with the learner's level:
  Sprout (level 1, 5 petals), Bud (2, 7), Daisy (4, 10), Full bloom (7, 12
  with an inner ring) and Champion bloom (11, 14 petals and sparkles). Levels
  also unlock costumes, all deliberately silly at the owner's request: traffic
  cone (2), dad moustache (3), clown nose (4), taped glasses (5), unibrow (6),
  propeller beanie (7), sock on the head (8), bucket (10), tinfoil hat (12) and
  a dunce cap (15). Me shows Papatya's wardrobe; tap a costume to put it on or
  take it off (kept on the device, `lumio.costume`). Today's Papatya wears it
  (`lib/domain/bloom.ts`, `components/fun/Costume.tsx`).
- **Interactive diagrams** (row 1.1-9): a lesson picture may list `labels`,
  the names written on it that the learner can practise (at least 4; each
  must match the drawing's own text, which may wrap over stacked lines;
  content:check verifies them, `lib/content/figure-labels.ts`). Such a
  picture gets two buttons: Hide labels (each name turns into a "?" to tap
  and check) and Quiz me (5 rounds; one part is marked and the learner picks
  its name from 4, each part asked once, `lib/learn/diagram-quiz.ts`), with
  the usual right/wrong feedback and vibration. Nothing is saved. 25 of the
  40 pictures have labels; the rest (comparisons, processes, formulas,
  pictures with fewer than 4 part names) don't.
- **Exam simulator** (row 1.1-11): a card on each subject page, after the
  mock exam, opens `/learn/<subject>/simulator`. A go is the whole subject
  like the real exam: 60 questions in 90 minutes from every chapter, studied
  yet or not, always open. It is drawn fresh each go with no lean on past
  mistakes: chapters take turns (in a random order) giving one question each,
  each from the next of their topics, so every chapter is asked about twice
  (`drawSimulator` in `lib/quiz/draw.ts`). Timing and scoring are the mock
  exam's (questions left when time runs out count as wrong, 70% passes).
  Goes are saved as mock attempts with scope `<subject>.full`, so they stay
  apart from the mock exam without a migration and feed mistakes and review
  like any answer. The result links to a report (`.../simulator/report/<id>`):
  the score, then every chapter asked from weakest to strongest, chapters
  under 70% marked weak with links to their topics. The simulator screen lists
  the last 10 goes and the best score (`lib/domain/simulator.ts`,
  `lib/learn/simulator.ts`). The mock exam stays as it was: it asks only
  about passed topics and leans on mistakes, so it is the study tool, and the
  simulator is the dress rehearsal.
- **Savage mode** (row 1.1-12, owner's request): Papatya roasts the
  learner's study habits, swearing allowed, using the owner's words ("poz",
  "esh", "eshu glir"). It is **on by default** and the learner can turn it off
  in Me (`profile.savage_mode`, copied to the device as `lumio.savage` for
  the quiz). It overrides the "no guilt-tripping" rule of 3.5 and 3.6 while
  on. Where it shows: a line under every wrong quiz or exam answer; a "Papatya
  says" card on Today (a backhanded compliment once today counts, drama the
  day after a freeze, a eulogy when the streak is back to 0, nagging
  otherwise, a new line each hour), and Papatya **wilts** while nothing is
  done today; the daily nudges, the 21:00 streak saver and the Sunday recap
  notification; a verdict on the weekly recap (good week = planned time met,
  empty, or slow); and a **Hall of shame** of fake achievements on Me (when
  each is earned is fixed in `lib/domain/shame.ts`: missed days, freezes
  used, quizzes failed or under 30%, a quiz at 2–5 am, an empty evening, a
  lost streak). Every line is in one file, `content/savage-lines.ts`,
  grouped by where it shows, with nicknames for `{name}` and a slot for
  inside jokes; the owner adds lines there. Hard limits: no slurs, no
  identity jokes, nothing about the learner's body or health.
- **Ask Papatya** (row 1.1-10, built last): an "Ask Papatya" card under the
  key points of every topic opens a small chat about that topic. The owner
  approved it as the first runtime AI in the app (photo cards, 3.14, is the
  second and last), on the condition that it
  costs nothing: it uses the Worker's Workers AI binding (`AI` in
  wrangler.jsonc, no API key) with `@cf/google/gemma-4-26b-a4b-it` (thinking
  off), falling back to `@cf/meta/llama-3.1-8b-instruct-fp8-fast` when it
  gives no answer; both run on the Workers Free plan, inside its free 10,000
  neurons a day. A
  question sends the lesson text (cut to 12,000 characters), the last 6
  turns and the question, with rules: answer briefly at entrance-exam level,
  never contradict the lesson, say so when unsure, stay on biology and
  chemistry (`lib/ask/prompt.ts`). Each learner gets 30 questions a day in
  their zone, about 40 neurons each, counted in `ask_log` (topic and day
  only, never the words) before the model is called. The chat lives on the
  screen only, and says answers can be wrong and the lesson is what counts.
  If the binding is missing or the allowance is used up, the card says
  Papatya can't answer right now. The answers are not savage, but in savage
  mode the card's title adds a random nickname from the lines file on every
  visit ("Ask Papatya, esh").
- **Opening song** (owner's request): six seconds of "Papatya Gibisin"
  (Tanju Okan, 0:17 to 0:23, trimmed with ffmpeg to
  `public/sounds/papatya-gibisin.mp3`; the full song is not in the repo)
  play when the app opens: once per visit, and again when the learner comes
  back after 30 minutes or more away. Browsers block sound until the page is
  touched, so if it can't play straight away it plays on the first tap or
  key press. It lives in the app shell, so changing screens doesn't replay it
  (`components/feel/OpeningSong.tsx`, `lib/feel/opening-song.ts`).

### 3.13 Silly stuff and pranks

Approved by the owner on 2026-12-10 (roadmap 8.3). Light jokes, never a
guilt trip outside savage mode.

- **Fake 0%** (`lib/domain/prank.ts`, `components/fun/usePrank.ts`): after a
  quiz scoring 90% or more, with a 15% chance and at most once every 3 days
  per device, the result shows 0% and a wilting Papatya for 2 seconds, then
  "Just kidding!" with the real score, a party hat and confetti (no confetti
  with reduced motion). A perfect score otherwise shows Papatya in sunglasses.
- **Easter eggs** (`lib/domain/eggs.ts`): Papatya on Today wiggles when tapped,
  and 3 quick taps (under 1.2 s apart, the owner's pick on 2026-12-10) make it dizzy for 4 seconds: spiral
  eyes, stars, a wobble. **Cheat code**: searching for `CHEAT_CODE` (in
  `lib/domain/eggs.ts`, set to `tsantsratsa` by the owner on 2026-12-10, any letter case, spaces ignored; the owner
  picks it and tells the learner) puts a spinning daisy on every button for
  24 hours on that device (`components/fun/DaisyDay.tsx`, `html.daisy-day` in
  `app/globals.css`). The search page shows a card to turn them off or on.
- **Streak funeral** (`streakFuneral` in `lib/domain/streak.ts`,
  `components/fun/StreakFuneral.tsx`): when a day closes as missed and the
  streak before it had 2 or more active days, Today shows a tiny tombstone,
  "Here lies the N-day streak", for 4 days after the miss, with a comeback
  challenge: study 3 days in a row. Once done, the card says "Back from the
  dead". A second miss in a row buries the funeral too.
- **April 1 flip** (`upsideDown` in `lib/domain/eggs.ts`,
  `components/fun/AprilFlip.tsx`): on April 1 in the learner's zone the whole
  app shows upside down (`html.upside-down` in `app/globals.css`), with an
  upright "Flip me back" button that keeps it normal for the rest of that day
  on the device. Approved by the owner on 2026-12-10, with the button.

### 3.14 Version 1.2
Features the owner picked on 2026-12-10, one PR each (roadmap 8.4). Weak-spot
practice and the weekly recap already existed (3.12), so 1.2 builds on them.
All of them are free to run.

- **Boss battles** (row 1.2-1): every section exam is a boss, and each
  subject's mock exam is that subject's final boss: Thornwick the Tangled
  Weed (Botany), Sir Wriggles the Parasite Prince (Zoology), Grumbletum the
  Gut Goblin (Human body), Mutato the Twisted Helix (General Biology),
  Molezilla the Avogadro Beast (General chemistry), Rustbeard the Iron Golem
  (Inorganic), Benzebub the Ring Lord (Organic), and the Biology and
  Chemistry Overlords. A boss has as many hit points as right answers
  needed to pass (25 questions: 18 HP), so every right answer lands one hit
  and the boss goes down exactly when the exam is passed. A card above the
  questions shows the boss (pastel line art, `components/fun/Boss.tsx`), its
  health bar and a line it says: an intro, a gentle taunt after a wrong
  answer, an "ow" after a right one. When too few questions are left to win,
  it says so. The result shows the boss knocked out or still standing; the
  section's exam row reads "Boss: <name>" and "Beaten" once passed. Names
  and lines are in `lib/domain/boss.ts`; they are game banter, not roasts,
  so they stay out of `content/savage-lines.ts` (savage mode still adds its
  roast under wrong answers). Scoring, saving and XP don't change.
- **Daily mystery question** (row 1.2-2): a Mystery question card on Today
  (until it is answered) opens `/mystery`: one question a day from a topic
  the learner has learned (lesson read or quiz passed), never saying which
  topic. It is picked from the learner's local date (`Europe/Oslo` by
  default), so it is the same all day and changes at their midnight
  (`lib/domain/mystery.ts`). One go only: a second answer is refused. Right
  on that go earns a **+25 XP bonus** on top of the usual 10 for a right
  answer; wrong joins the mistakes notebook as any miss does. It is saved
  as a `quick` attempt with scope `mystery.<yyyymmdd>`, so no migration;
  XP counts the days whose first mystery attempt passed.
- **Photo cards** (row 1.2-3, owner's decision 2026-12-10): Review, Photo
  cards (`/review/photo`) lets the learner take or pick a photo of their own
  notes; Papatya drafts up to 12 flashcards from it, which the learner checks,
  edits or removes before keeping them. Kept cards are listed there (delete
  any) and practised as a deck; they are the learner's own, so they are not
  part of spaced review or XP. This is the **second and last runtime AI
  exception** after Ask Papatya, under the same condition: free only. The
  browser shrinks the photo to 1280 px (JPEG) and sends it as a data URL
  (JPEG, PNG or WebP, at most 2,000,000 characters; Server Actions accept 3
  MB) to the Worker's `AI` binding, trying `@cf/google/gemma-4-26b-a4b-it`
  (vision, thinking off) and then `@cf/meta/llama-4-scout-17b-16e-instruct`,
  both on the Workers Free plan. The prompt asks for JSON cards only from
  what the notes say; the answer's first JSON list is read and tidied
  (`lib/photo/cards.ts`). Each learner gets **5 photos a day** in their zone,
  a few hundred neurons each, counted in `photo_scans` (the day only)
  before the model is called. The photo is never stored; only kept cards
  are, in `photo_cards` (RLS: the learner reads and changes only their own).
- **Shareable recap card** (row 1.2-4): the weekly recap (3.12) ends with
  "Share your week", a 1080 × 1350 picture drawn in the browser on a canvas:
  Papatya, the week's dates, study time, topics finished, days studied (of
  7), quizzes with their average, the best streak, the week's days as dots
  and a cheerful line to match (`lib/domain/sharecard.ts`,
  `components/progress/ShareRecapCard.tsx`). Colours and fonts are read from
  the theme tokens, so it follows the accent and light or dark mode. Share
  opens the phone's share sheet with the image (where the browser can share
  files); Save image downloads the PNG. Nothing is uploaded, and savage mode
  roasts are never on it, since the picture can leave the app. This is the
  only "sharing" in Papatya: there are still no in-app social features.

---

## 4. UI and theme system

Direction from the reference images: lavender/purple line-illustration screens
with lots of white space, rounded cards and soft fills; plus a warm cream
"summary card" layout with a large number, a short sentence and a clear button.

- **Tokens as CSS variables** in `app/globals.css`: neutrals (`--bg`, `--surface`,
  `--surface-sunken`, `--border`, `--text`, `--muted`), accent (`--accent` fill,
  `--accent-contrast` text on it, `--accent-soft` tint, `--accent-strong` accent
  text and focus rings) and status (`--success`, `--warn`, `--danger`, each with a
  `-soft` fill). Each is one `light-dark()` value, so both modes live in one list.
  Tailwind reads them (`bg-surface`, `text-accent-strong`...) and its default
  palette is turned off, so no component can hardcode a color.
- **Contrast is tested**: a unit test parses the tokens and checks WCAG AA (4.5:1)
  for every text/background pair, in both modes, for all 360 accent hues, and
  that every color stays inside the sRGB gamut.
- **Accent picker**: presets Lavender (default), Mint, Peach, Sky, Rose, Butter, plus
  a custom hue slider (Lavender 290, Mint 165, Peach 50, Sky 235, Rose 355,
  Butter 95, as OKLCH hues). An accent is only a hue (`--accent-h`); every accent
  token is derived from it in OKLCH at fixed lightness and chroma, so every
  accent passes WCAG AA. Buttons are pastel with dark text.
- **Saving the choice**: mode and accent are kept in `localStorage` and applied by a
  tiny inline script in `<head>` before first paint (no flash). They move to the
  `profile` row once the database exists (PR 6).
- **Light mode**: warm off-white/cream background, white cards.
  **Dark mode**: deep plum-navy background, slightly lifted cards, accents
  softened. Light by default; the learner can pick Dark or "Auto" (follow
  the device setting) under Me, Appearance.
- **Shape and type**: 20 to 24px card radius, pill buttons, generous spacing;
  a friendly rounded sans for UI (e.g. Nunito or Plus Jakarta Sans) and a soft
  serif for big headings (e.g. Fraunces), like the summary-card reference.
- **Illustrations**: simple line art with a single accent fill, recolored by the accent.
- **Motion**: short, springy, subtle. All motion respects `prefers-reduced-motion`.
- **Laptops**: phone first, but from 1024px wide the root text size grows a
  little (17px, then 18px from 1280px) so everything scales together, the side
  rail widens, and the five tab screens use a wider column with two or three
  card columns (`components/shell/Main.tsx`). Lessons, quizzes and settings keep
  a comfortable reading width.
- **Instant screens**: every signed-in screen has a `loading.tsx` that shows a
  soft skeleton (`components/shell/PageSkeleton.tsx`) the moment a tab or link
  is tapped, while its data loads. Layouts don't wait on data (the topic
  layout's focus timer loads in its own Suspense), so the skeleton is never
  held up.
- **Accessibility**: AA contrast, 44px touch targets, full keyboard support, labels on all controls.

---

## 5. Data model

### 5.1 Content (in repo, read-only at runtime)
```
content/
  syllabus.json                       # subjects → sections → chapters → topics, in PDF order
  biology/<section>/<topic-id>.json   # e.g. biology/zoology/bio.zoology.t07.json
  chemistry/<section>/<topic-id>.json
  quizzes/<bank-id>.json              # ladder banks: <chapter>.pair1|pair2|chapter, <section>.exam
  figures/<name>.svg                  # line-art figures for explanations and diagram labeling
```
Section folders and IDs: Biology `botany`, `zoology`, `body` (Structure and
function of the human body), `general`; Chemistry `general`, `inorganic`,
`organic`. Chemistry topics keep the PDF's running numbers (t01 to t41) across
sections. Every syllabus topic keeps its PDF line verbatim (`pdfText`) next to a
short app `title`, plus the PDF's bullet points as `subtopics`.

The schemas live in `lib/content/schema.ts` (Zod). A topic file:
```ts
Topic {
  id, subjectId, sectionId, chapterId, number, title, subtopics: string[],
  hasCalculations: boolean,              // true → 5 to 8 exercises, false → none
  effort: 'light' | 'medium' | 'heavy',  // drives the study schedule
  quizFormat: QuestionType[],            // the formats this topic's quizzes use
  explanation: { sections: { heading, body /* markdown */, figure?: { file, alt, caption? } }[], keyPoints: string[] },
  flashcards: { id, front, back }[],     // 6 to 15
  exercises: { id, prompt, answer, unit, tolerance, check, hints: string[] /* ≤ 2 */, solution }[],
  questions: Question[],                 // topic quiz bank, 10 to 15 active questions
  sources: string[],                     // which PDF line(s) it covers
  review: { status: 'draft' | 'reviewed', reviewedBy?, reviewedAt? }
}
Question = common fields { id, type, prompt, explanation, difficulty: 1 | 2 | 3, tags, retired? }
  + one shape per type:
  single        options: { text, explanation }[], answer: index
  multiple      options: { text, explanation }[], answer: index[]
  true_false    answer: boolean
  matching      pairs: { left, right }[]           (app shuffles the right side)
  ordering      items: string[] in correct order   (app shuffles)
  fill_blank    prompt with "___", answer: accepted strings
  numeric       answer, unit, tolerance, check
  diagram_label figure, parts: { region, label }[]
  multi_step    steps: { prompt, answer, unit, tolerance, check }[]
QuizBank { id, kind: 'pair' | 'chapter' | 'exam', topicIds, questions: Question[], review }
```
Text fields marked Markdown use a small subset read by `lib/content/markdown.ts`
(paragraphs, bullet and numbered lists, tables, **bold**, *italic*); it is
rendered as React elements, never as raw HTML.
Every choice option carries its own explanation, so wrong options are always
explained. Numeric answers carry `check`, the arithmetic they come from
(e.g. `"0.5 * 22.4"`), which `content:check` recomputes. Tolerances are absolute.
Retired questions stay in the file with `retired: true` and don't count toward bank sizes.

Loading: `lib/content` validates `syllabus.json` once and exposes lookups
(`getTopicEntry`, `listTopics`, `nextTopic`, ...). Topic files and quiz banks are
listed in `lib/content/registry.ts` as static imports (Workers has no file
system) and are validated and cached on first load (`loadTopic`, `loadQuizBank`).

### 5.2 Learner data (Supabase Postgres, all rows owned by the one user, RLS on)
| Table | Purpose |
|---|---|
| `profile` | time zone, accent, theme mode, reminder window/count, exam deadlines per subject, weekly hours per weekday, pomodoro settings, xp, level |
| `topic_progress` | topic_id, explanation_read_at, exercises_done_at, best_quiz_score, completed_at |
| `step_progress` | topic_id, step key (`explanation.<n>` for the nth section, `flashcards.done` after a full round; exercise steps later), done_at, for fine checkboxes |
| `quiz_attempts` | id, kind (topic/pair/chapter/section/mock/quick), scope_id, counts, score, passed, started_at, finished_at |
| `quiz_answers` | attempt_id, question_id, given (JSON, shape in `lib/quiz/grade.ts`), correct, answered_at |
| `review_items` | item_id (question or flashcard), kind, step (1/3/7/14/30), due_on, mastered_at, last_result, last_wrong_given (for the notebook) |
| `streak_days` | local_date (PK), status (active/frozen/missed), closed_at |
| `streak_state` | current, longest, last_closed (local date), freeze_month, freezes_used |
| `xp_events` | source, amount, created_at |
| `badges` | badge_id, earned_at |
| `push_subscriptions` | endpoint (PK), p256dh, auth, device_label, created_at, last_sent_at |
| `reminders` | id, local_date, kind (daily/saver/recap), send_at (UTC), sent_at, skipped_at, item_id, url, done_at |
| `pomodoro_sessions` | started_at (PK with user), minutes, topic_id, finished_at (finished focus sessions only) |
| `lesson_notes` | id, topic_id, part, quote (highlighted words, nullable), body (note, nullable), created_at, updated_at |
| `ask_log` | id, topic_id, local_date, asked_at (Ask Papatya's daily limit; no words kept) |
| `photo_scans` | id, local_date, scanned_at (photo cards' daily limit; no image kept) |
| `photo_cards` | id, front, back, created_at (flashcards the learner kept from photos) |

Progress percentages are computed, not stored (`lib/domain/progress.ts`):
- topic = steps done / steps (explanation, exercises if it has calculations, quiz);
- chapter = (sum of its topics' fractions + ladder quizzes passed) / (topics + ladder quizzes);
- section = chapters weighted by topic count, plus the section exam as one extra
  step worth one topic;
- subject = sections weighted by topic count (mock exams are practice, not a step).

### 5.3 Sign-in
- Email only, no password. The email carries a link and a 6+ digit code; the code
  is for the installed app on iPhone, where a link opens Safari instead of the app.
- **One learner (plus the owner):** a trigger on `auth.users` only accepts
  emails listed in `private.allowed_emails` (the learner's and the owner's; if
  the list is empty, only the first account) and creates each account's
  `profile` row with the defaults from 3.5, 3.9 and 3.10. Every account has its
  own data under RLS; the owner's account can't see the learner's progress.
  Sign-ups are also turned off in the Supabase dashboard once both have signed in.
- Every page except `/sign-in` and `/auth/*` needs a session; `middleware.ts`
  refreshes it and redirects signed-out visitors.

---

## 6. Content pipeline (PDF → app)

1. **Extract syllabus**: `pdftotext` the two PDFs, hand-check, write
   `content/syllabus.json` (subjects, sections, numbered topics, subtopics, chapters).
2. **Generate**: in dev sessions, Claude writes one topic file at a time from the
   syllabus line, following a fixed prompt kept in `content/PROMPT.md` (level:
   pre-medical entrance exam; English; neutral tone; no copyrighted text copied).
3. **Validate**: `npm run content:check` (rules in `lib/content/check.ts`, run in CI)
   checks:
   - the syllabus: schema, unique IDs, PDF numbering, the chapter rule;
   - every topic file and quiz bank against its Zod schema (answer indexes in
     range, bank sizes, ID prefixes), at the path its ID gives, agreeing with the
     syllabus (chapter, number, title, subtopics);
   - IDs unique across all files; explanations of 300 to 900 words; figures
     present in `content/figures/`;
   - numeric answers recompute from their `check` expression within tolerance;
   - ladder banks: a pair bank covers 2 consecutive topics of its chapter, a
     chapter bank the whole chapter, an exam bank the whole section, with at
     least 4 / 6 / 10 dedicated questions;
   - `lib/content/registry.ts` lists exactly the files on disk.
   `-- --require-all` also makes a syllabus topic without a file an error. All
   129 topics were written by 7 Dec 2026, so CI runs the check with it.
4. **Review**: each file starts `review.status = 'draft'`. Facts and answers are
   checked (spot-check against standard textbooks; numeric answers re-solved),
   then set to `reviewed`. The app shows a small "draft" chip on unreviewed topics.
5. **Ship**: content is bundled at build time (static import), so pages load
   offline once cached by the service worker.
6. **Edit later**: fix a file, rerun the check, commit. Question IDs stay stable so
   history and review items keep working; a removed question is marked `retired`
   rather than deleted.

Generation order: one pilot chapter first (Chemistry, General chemistry t01 to t03,
which includes calculations) to settle tone and format, then section by section.

---

## 7. Scheduled jobs (Cloudflare Cron Triggers)

| Job | Schedule | Does |
|---|---|---|
| `close-day` | every 5 min | If the learner's local date has rolled over, close every unclosed past day (streak/freeze rules in 3.6). Idempotent. |
| `reminders` | every 5 min | Plan today's random times (seeded per day, so every run agrees), add the 21:00 streak saver if nothing counted and the Sunday 19:00 recap, then claim and send due reminders via Web Push, picking the task at send time. |

All rule logic (streak close, freeze use, reminder time picking, review scheduling, study schedule,
ladder unlocks, XP/levels) lives in pure TypeScript functions in `lib/domain/`,
shared by the app pages and the scheduled handler (same Worker, same codebase), and covered by unit tests with fixed
clocks and time zones (including DST changes).

The Worker entry is `worker.ts`: OpenNext's generated fetch handler plus a
`scheduled` handler that runs the jobs in `jobs/`. Schedules live in
`wrangler.jsonc` (`triggers.crons`). Jobs use `SUPABASE_SECRET_KEY` (bypasses RLS)
and act per profile.

---

## 8. Build phases

Each phase ends in a working, deployed app and its own PR(s).

0. **Scaffold**: Next.js + TypeScript + Tailwind + Supabase client, theme tokens,
   accent picker and light/dark, app shell with bottom nav, PWA manifest and
   service worker, lint/typecheck/test in CI. Single-user magic-link auth with
   sign-ups disabled.
1. **Content foundation**: `syllabus.json` for both subjects, Zod schema,
   `content:check`, generation prompt, pilot chapter (chem general t01 to t03) reviewed.
2. **Learn flow**: Learn tree with bars and checkboxes, topic page (explanation,
   flashcards, exercises, topic quiz with instant explanations), topic completion, confetti.
3. **Quiz ladder and review**: pair/chapter quizzes, section exams, mock exam,
   mistakes notebook, spaced review queue, flashcard scheduling.
4. **Motivation**: Today screen, streak + automatic freezes, XP/levels/badges, mascot moods.
5. **Reminders**: push subscription and install onboarding, reminder planning and
   sending, quick-question screen, streak saver, reminder settings.
6. **Tools and polish**: pomodoro, study schedule with editable exam deadlines and daily targets, Progress screen
   charts, accessibility pass, empty states, offline handling.
   Polish (row 27): an axe-core pass over every screen in light and dark mode
   (fixed: labels on plain spans); an offline note in the app shell while the
   device has no connection; friendly error and not-found screens with Papatya.
7. **Content rollout**: generate and review the remaining topics in batches,
   in the order of the study schedule (3.10), always staying a few weeks ahead
   of where the learner is.

Phases 2 to 6 can start with the pilot topics while phase 7 continues in parallel.

### 8.1 PR roadmap

Each PR does one thing, has a Conventional Commit title, links the plan section
it implements, and leaves `main` working. Inside a PR, each commit is one
logical step that passes lint, typecheck and tests on its own. PRs are merged
with **rebase and merge**, so these commits land on `main` as they are and the
history reads as a story.

| # | PR | Phase |
|---|---|---|
| 1 | `docs: product plan and CLAUDE.md` (this PR, squash-merged into one commit) | – |
| 2 | `chore: scaffold Next.js, TypeScript, Tailwind, ESLint, Vitest, CI, PR template, Cloudflare Workers deploy` | 0 |
| 3 | `feat(theme): design tokens, light/dark modes, accent presets and picker` | 0 |
| 4 | `feat(shell): app shell, bottom nav, placeholder screens` | 0 |
| 5 | `feat(pwa): manifest, icons, service worker, install prompt` | 0 |
| 6 | `feat(db): Supabase project, profile table, magic-link auth, sign-up lock, RLS` | 0 |
| 7 | `feat(content): syllabus.json, content schema and loaders` | 1 |
| 8 | `chore(content): content:check validation script` | 1 |
| 9 | `content: generation prompt and pilot topics (Botany t01–t02, General chemistry t01–t03)` | 1 |
| 10 | `feat(learn): syllabus tree with progress bars and checkboxes` | 2 |
| 11 | `feat(topic): topic page, explanation steps, progress tables` | 2 |
| 12 | `feat(flashcards): topic flashcards` | 2 |
| 13 | `feat(exercises): numeric practice with hints and worked solutions` | 2 |
| 14 | `feat(quiz): quiz engine, question types, instant explanations` | 2 |
| 15 | `feat(topic): completion rules and confetti` | 2 |
| 16 | `feat(ladder): pair and chapter quizzes` | 3 |
| 17 | `feat(exams): section exams and full-subject mock exams` | 3 |
| 18 | `feat(review): spaced review queue and mistakes notebook` | 3 |
| 19 | `feat(streak): streak, automatic freezes, close-day job` | 4 |
| 20 | `feat(xp): XP, levels and badges` | 4 |
| 21 | `feat(today): Today screen and Lumi mascot` | 4 |
| 22 | `feat(push): push subscriptions and install onboarding` | 5 |
| 23 | `feat(reminders): random daily reminders, quick question screen, streak saver` | 5 |
| 24 | `feat(schedule): study schedule, editable exam deadlines, daily targets` | 6 |
| 25 | `feat(pomodoro): focus timer` | 6 |
| 26 | `feat(progress): Progress screen and charts` | 6 |
| 27 | `chore: accessibility, offline and empty-state polish` | 6 |
| 28+ | `content: <section>` one PR per section (General Biology split into ~4 PRs), in schedule order | 7 |

### 8.2 Version 1.1 roadmap

Same rules as 8.1. Features are described in 3.12.

| # | PR |
|---|---|
| 1.1-1 | `feat(search): search across all topics` |
| 1.1-2 | `feat(audio): read lessons and flashcards aloud` |
| 1.1-3 | `feat(feel): page transitions, quiz feedback, vibration` |
| 1.1-4 | `feat(notes): notes and highlights in lessons` |
| 1.1-5 | `feat(weak-spots): daily weak-spot practice` |
| 1.1-6 | `feat(pace): pace warning and catch-up plan` |
| 1.1-7 | `feat(recap): weekly recap every Sunday` |
| 1.1-8 | `feat(fun): Papatya grows with levels` |
| 1.1-9 | `feat(diagrams): tap-to-name lesson pictures and mini quiz` |
| 1.1-10 | `feat(ask): Ask Papatya, on the Workers AI free tier` |
| 1.1-11 | `feat(exams): full-subject exam simulator` |
| 1.1-12 | `feat(savage): savage mode, on by default` |

Ask Papatya (1.1-10) is built last.

### 8.3 Silly stuff and pranks

Approved by the owner on 2026-12-10. Same rules as 8.1; one PR each.

| # | PR |
|---|---|
| S-1 | `feat(fun): Papatya moods: asleep, sunglasses, wilting when the streak is in danger` (3.7) |
| S-2 | `feat(fun): rare fake 0% screen after a great quiz` (3.13) |
| S-3 | `feat(fun): easter eggs: dizzy Papatya and the daisy cheat code` (3.13) |
| S-4 | `feat(streak): streak funeral and comeback challenge` (3.13) |
| S-5 | `feat(fun): April 1 upside-down app with a flip-back button` (3.13) |

### 8.4 Version 1.2 roadmap

Same rules as 8.1. Features are described in 3.14.

| # | PR |
|---|---|
| 1.2-1 | `feat(boss): boss battles on section and mock exams` |
| 1.2-2 | `feat(mystery): daily mystery question with bonus XP` |
| 1.2-3 | `feat(photo): flashcards from a photo of notes, on Workers AI's free tier` |
| 1.2-4 | `feat(recap): a shareable picture of the weekly recap` |

Domain rules (streak, ladder, review, schedule, XP) arrive in the PR that first
needs them, as a pure module in `lib/domain/` with its tests in the same PR.

---

## 9. Answered questions
- **Exam dates:** defaults set in 3.10 (24 and 25 July 2027), editable either way.
- **Order:** PDF order within each subject, both subjects in parallel.
- **Exam format:** no fixed format; each topic uses the formats that suit it (3.2).
