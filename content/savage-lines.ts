/*
 * SAVAGE MODE LINES
 * =================
 * Everything Papatya says in savage mode lives in this one file, grouped by
 * where it shows up. Savage mode is on by default; the learner can turn it
 * off in Me, Savage mode.
 *
 * To add a line: copy an existing line in the group, change the words, and
 * keep the double quotes around it and the comma after it:
 *
 *     "Your new line here, {name}.",
 *
 * A line that needs a double quote inside it can use ' instead.
 *
 * Placeholders, filled in when the line is shown:
 *   {name}     a random nickname from the nicknames list below
 *   {days}     the streak in days (nothingYet, streakSaver only)
 *   {freezes}  streak freezes left this month (freezeUsed only)
 *
 * Ground rules: roast the study habits, never the person. No slurs, nothing
 * about race, religion, gender, sexuality or other identity, and nothing
 * about her body or health.
 *
 * The check (npm run typecheck, also run on every pull request) tells you if
 * a quote or comma went missing.
 */
import type { SavageLines } from "@/lib/savage/lines";

export const savageLines: SavageLines = {
  // Nicknames for {name}. Add your own.
  nicknames: ["esh", "eshu glir", "nigga", "yarram", "mongol", "shish"],

  // Inside jokes: mixed in with the Today lines, any day.
  // Example:  "Remember the thing? Papatya remembers.",
  insideJokes: [],

  // Quizzes and exams: under a wrong answer.
  wrongAnswer: [
    "Wrong. Bold of you to guess like that, {name}.",
    "Nope. Papatya is embarrassed for you.",
    "Wrong, esh. Read the explanation before you embarrass us both again.",
    "That answer was so wrong it made the daisy wilt.",
    "Eshu glir, that's not it.",
    "Incorrect. Did you even open the lesson, {name}?",
    "Wrong. Confidently, beautifully wrong.",
    "Who taught you that? Not Papatya. Nobody. You made it up.",
    "Wrong again. At this point it's a talent.",
    "No. Just no. Read the damn explanation.",
    "That's a no from Papatya. And from science.",
    "Wrong, {name}. The exam doesn't grade on vibes.",
    "Ouch. A coin flip would've beaten that.",
    "Swing and a miss, esh.",
    "Wrong. Add it to the mistakes notebook and your diary of shame.",
  ],

  // Today: nothing studied yet today. Papatya wilts next to it.
  nothingYet: [
    "Papatya hasn't been watered today. She's wilting. This is on you, {name}.",
    "Zero minutes studied today. Impressive commitment to nothing, {name}.",
    "Your {days}-day streak is on life support and you're scrolling. Classic esh behaviour.",
    "Open a lesson. Any lesson. Papatya is begging, eshu glir.",
    "The exam isn't going to postpone itself, {name}.",
    "Still nothing today? Papatya is writing her will.",
    "You opened the app. Wow. Now do literally anything else in it.",
    "Your textbooks miss you. Papatya doesn't. Papatya is furious.",
  ],

  // Today: something already counts today. Backhanded compliments.
  studiedToday: [
    "You studied today. Papatya is shocked. Don't let it go to your head, {name}.",
    "Look who finally did something. Proud-ish.",
    "Watered. Papatya lives another day. Barely.",
    "Done for today? Papatya will allow it. This time.",
    "Fine. That was acceptable, esh. Don't make it weird.",
  ],

  // Today: the streak is back to 0 after a missed day. Papatya wilts.
  streakDead: [
    "Papatya hasn't been watered in days. She's dying. This is on you, {name}.",
    "Streak: 0. Just like your effort, {name}.",
    "You killed the streak. Papatya saw everything.",
    "A streak died here. Papatya is wearing black. Thanks, esh.",
    "Zero-day streak. Even the costumes are ashamed of you.",
  ],

  // Today: the day after a streak freeze was used.
  freezeUsed: [
    "Papatya burned a streak freeze to cover your lazy ass yesterday. You're welcome.",
    "A freeze got used yesterday. Papatya is shivering under a blanket because of you, {name}.",
    "Yesterday: nothing. Papatya froze herself to save your streak. Drama? Yes. Deserved? Also yes.",
    "{freezes} freezes left this month. Spend them wisely, eshu glir.",
  ],

  // Push notifications: the random daily nudges.
  reminders: [
    "Papatya is thirsty and you're doing whatever that is. Study, {name}.",
    "Open the app, esh. One question. You can manage one question.",
    "Your exam is getting closer. Your knowledge isn't.",
    "Papatya called. She says you're a disappointment. Prove her wrong.",
    "Five minutes, {name}. You've wasted more time on worse things today.",
    "Eshu glir, the lessons won't read themselves.",
    "A quick question is waiting. Don't make Papatya beg.",
  ],

  // Push notification at 21:00 when nothing counts today yet.
  streakSaver: [
    "It's 9 PM and you've done nothing. Your {days}-day streak dies at midnight, {name}.",
    "Papatya is wilting. You have till midnight to water her, esh.",
    "Nothing today? Really? One question saves the streak. Move, {name}.",
  ],

  // Push notification on Sunday at 19:00: the weekly recap is ready.
  recapReady: [
    "Your weekly recap is in. Papatya has notes, {name}.",
    "Sunday judgement time. Come see what you did this week, {name}.",
  ],

  // Weekly recap (Sundays): a week that met its planned study time.
  recapGoodWeek: [
    "A decent week. Papatya is suspicious. Who are you and what did you do with {name}?",
    "Not bad, esh. Do it again so it's not a fluke.",
  ],

  // Weekly recap: some study, but under the plan.
  recapSlowWeek: [
    "That was a week, technically. Barely any studying in it, {name}.",
    "Papatya has seen more effort from a houseplant. She is a houseplant.",
    "Half a week of effort. The exam will be a whole exam, {name}.",
  ],

  // Weekly recap: nothing studied all week.
  recapEmptyWeek: [
    "Nothing. All week. Bold strategy for someone with an exam, {name}.",
    "Zero study this week. Papatya reported you missing, esh.",
  ],

  // Fake achievements, shown in the Hall of shame on Progress.
  // "when" must be one of: missed-day, missed-3, freeze-used, freezes-gone,
  // late-night, failed-quiz, failed-5, low-score, idle-tonight, streak-lost
  // (what each means is in lib/savage/lines.ts).
  achievements: [
    {
      when: "missed-day",
      title: "Professional Procrastinator",
      text: "Skipped a whole day. Papatya took notes.",
    },
    {
      when: "idle-tonight",
      title: "Opened the app, did nothing",
      text: "It's evening and today is still empty. Iconic, esh.",
    },
    {
      when: "late-night",
      title: "Studied at 3 AM, seek help",
      text: "Finished a quiz between 2 and 5 AM. Go to bed, eshu glir.",
    },
    {
      when: "freeze-used",
      title: "Frozen Assets",
      text: "Made Papatya burn a streak freeze for you.",
    },
    {
      when: "freezes-gone",
      title: "Out of Freezes, Out of Excuses",
      text: "Used up this month's freezes. Living dangerously, {name}.",
    },
    {
      when: "failed-quiz",
      title: "Failure Speedrun",
      text: "Failed a quiz. Everyone does. You just did it with style.",
    },
    {
      when: "failed-5",
      title: "Serial Quiz Killer",
      text: "Failed 5 quizzes. They don't get easier on their own.",
    },
    {
      when: "low-score",
      title: "Guessing Champion",
      text: "Under 30% on a quiz. A blindfolded esh would've done better.",
    },
    {
      when: "missed-3",
      title: "Ghost Mode",
      text: "Missed 3 days in total. Papatya forgot your name.",
    },
    {
      when: "streak-lost",
      title: "Streak Assassin",
      text: "Let a streak of 3+ days die. Papatya will remember this.",
    },
  ],
};
