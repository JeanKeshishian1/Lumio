# Writing a topic file

This is the fixed brief for writing (or regenerating) one topic file under
`content/`. Every topic is written from it, one file at a time, so the whole
curriculum reads the same. The rules it refers to are in
[`docs/PLAN.md`](../docs/PLAN.md) (3.1 to 3.3, 6) and
[`lib/content/schema.ts`](../lib/content/schema.ts).

## Inputs

- The topic's entry in `content/syllabus.json`: ID, number, title, the PDF line
  (`pdfText`) and any subtopics.
- The topics just before and after it in the same section, to know what is
  covered elsewhere. Teach what the PDF line names; mention a neighbouring
  idea only as far as this topic needs it, and say where it is covered in full.

## Audience and voice

- The learner is preparing for the YSMU entrance exams (pre-medical level, the
  level of a final-year school course). Assume only what earlier topics teach.
- English, plain and friendly. Short sentences, active voice, one idea per
  paragraph. Speak to the learner as "you" and never assume pronouns.
- Write everything fresh. Don't copy textbook or website text.
- Accuracy comes first. If a fact varies between textbooks, give the version
  that entrance exams expect and add a short note if the other one is common.

## Fixed conventions

- **Units:** SI units, with the symbols used in the explanation (g, mol, L,
  g/mol, kPa, °C, K). Write a value and its unit with a space: `22.4 L`.
- **Constants:** Avogadro constant N_A = 6.022 × 10²³ mol⁻¹ (exactly
  6.02214076 × 10²³ since 2019). Standard
  conditions (STP, "normal conditions") = 0 °C (273 K) and 101.3 kPa, where
  one mole of any gas takes up 22.4 L. Atomic mass unit u = 1.66 × 10⁻²⁴ g. Faraday constant F = 96,500 C/mol.
- **Relative atomic masses:** whole numbers except Cl = 35.5 (H 1, C 12, N 14,
  O 16, Na 23, Mg 24, Al 27, S 32, Cl 35.5, K 39, Ca 40, Fe 56, Cu 64).
  Exercises give the values they need until topic t02 has taught them.
- **Formulas:** Unicode subscripts and superscripts (H₂O, SO₄²⁻, 10²³) in
  prompts and text; `×` for multiplication. In `check` expressions use plain
  arithmetic (`0.25 * 6.022`).
- **Large numbers in answers:** ask for "how many × 10²³" with the unit set to
  `× 10²³ molecules` (or atoms, ions...) so the learner types a short number.

## The file

Path: `content/<biology|chemistry>/<section>/<topic-id>.json`. Add a line for
it to `lib/content/registry.ts`. Copy `id`, `chapterId`, `number`, `title` and
`subtopics` from the syllabus exactly. `sources` holds the PDF line.

1. **Explanation** (300 to 900 words over all section bodies). 3 to 6 sections,
   each with a short heading and a Markdown body. Bold each key term where it
   is first defined. Use a worked example in calculation topics. Then 4 to 6
   `keyPoints`, one sentence each, that summarise the topic.
   **Pictures** (optional, at most 3 per topic, one per section): add a
   `figure` to a section only when seeing it helps the learner (an organ, a
   cell, a life cycle, a molecule's shape, an apparatus), not for ideas that
   text says just as well. Draw it as line art in
   `content/figures/<topic-id>.<name>.svg`: a `viewBox` about 350 wide, no
   width/height, colors only through the classes in `lib/content/svg.ts`
   (pastel fills `rose`, `sky`, `mint`...; `tube` + `tube-rose` for vessels;
   `*-ink` for colored lines; `small` for minor labels), labels at least 13
   units tall so they stay readable on a phone. Use blue (`sky`) for
   oxygen-poor and pink (`rose`) for oxygen-rich blood. Give it an `alt` that
   says what the picture shows and a short `caption`. When the drawing names
   4 or more parts, list them in `labels`, spelled exactly as on the drawing
   (a name wrapped over two stacked lines counts as one label), so the
   learner can hide them and practise. Check it against the
   same sources as the text, and look at it on a phone-width screen.
2. **Flashcards** (6 to 15). Front: a term, a question or a formula to recall.
   Back: one or two sentences. One fact per card; no card repeats another.
3. **Exercises** (only when `hasCalculations` is true, 5 to 8). Go from one-step
   to multi-step. Each has a numeric `answer`, a `unit`, a `tolerance` that
   accepts sensible rounding, a `check` expression that recomputes the answer,
   up to 2 hints that nudge without giving the answer, and a Markdown worked
   `solution` that names the formula, substitutes the values and states the
   result with its unit.
4. **Questions** (10 to 15 active). Pick the formats that fit the topic (PLAN.md
   3.2) and list them in `quizFormat`. Spread `difficulty` 1 to 3, mostly 1
   and 2. Every question has an `explanation` of why the answer is right, and
   every choice option explains why it is right or wrong. Distractors are real
   misconceptions, not jokes. Numeric questions carry a `check`, like exercises.
   Don't reuse an exercise as a question.
5. `effort`: `light` (under ~30 min), `medium` (~30 to 60 min) or `heavy`.
6. `review.status` starts as `"draft"`.

## Before committing

- `npm run content:check` passes.
- Re-solve every numeric answer by hand and read each question as the learner
  would: is exactly one answer right (or exactly the listed ones)?
- Fact-check every statement and answer against a standard textbook or
  reference you actually open (for example OpenStax, IUPAC, NIST), fix what
  doesn't hold, then set `review.status` to `"reviewed"` with `reviewedAt` and
  a `reviewedBy` that names who checked it and only the sources opened.
- Read every flashcard, question, option explanation and exercise line by
  line, not just the lesson text: they must agree with the corrected lesson.
