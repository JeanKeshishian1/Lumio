/**
 * Badges (docs/PLAN.md 3.7), worked out from what the learner has done.
 * "Calculator" (a topic's exercises without hints) waits until hint use
 * is saved.
 */
export type BadgeFacts = {
  topicsCompleted: number;
  chapterQuizzesPassed: number;
  sectionExamsPassed: number;
  subjectsDone: number;
  longestStreak: number;
  /** A quiz or exam of 5+ questions with every answer right. */
  perfectQuiz: boolean;
  mistakesMastered: number;
  /** Local hours (0–23) at which quizzes were finished. */
  quizHours: readonly number[];
  /** Closed streak days in date order. */
  streakDays: readonly ("active" | "frozen" | "missed")[];
};

export type Badge = {
  id: string;
  title: string;
  /** How to earn it, shown on locked badges too. */
  how: string;
  earned: boolean;
};

/** A streak of 3+ active days after a missed day. */
export function hasComeback(days: BadgeFacts["streakDays"]): boolean {
  let missed = false;
  let run = 0;
  for (const status of days) {
    if (status === "missed") {
      missed = true;
      run = 0;
    } else if (status === "active") {
      run += 1;
      if (missed && run >= 3) return true;
    }
  }
  return false;
}

export function badges(f: BadgeFacts): Badge[] {
  const streak = (n: number): Badge => ({
    id: `streak-${n}`,
    title: `${n}-day streak`,
    how: `Keep a streak going for ${n} days.`,
    earned: f.longestStreak >= n,
  });
  return [
    {
      id: "first-topic",
      title: "First topic",
      how: "Complete your first topic.",
      earned: f.topicsCompleted >= 1,
    },
    {
      id: "first-chapter",
      title: "First chapter",
      how: "Pass your first chapter quiz.",
      earned: f.chapterQuizzesPassed >= 1,
    },
    {
      id: "section-done",
      title: "Section done",
      how: "Pass a section exam.",
      earned: f.sectionExamsPassed >= 1,
    },
    {
      id: "subject-done",
      title: "Subject done",
      how: "Complete every topic of a subject.",
      earned: f.subjectsDone >= 1,
    },
    streak(3),
    streak(7),
    streak(30),
    streak(100),
    {
      id: "perfect-quiz",
      title: "Perfect quiz",
      how: "Get every answer right in a quiz of 5 or more questions.",
      earned: f.perfectQuiz,
    },
    {
      id: "mistakes-10",
      title: "10 mistakes mastered",
      how: "Master 10 questions from your mistakes notebook.",
      earned: f.mistakesMastered >= 10,
    },
    {
      id: "night-owl",
      title: "Night owl",
      how: "Finish a quiz between 11 pm and 4 am.",
      earned: f.quizHours.some((h) => h >= 23 || h < 4),
    },
    {
      id: "early-bird",
      title: "Early bird",
      how: "Finish a quiz between 4 and 7 am.",
      earned: f.quizHours.some((h) => h >= 4 && h < 7),
    },
    {
      id: "comeback",
      title: "Comeback",
      how: "Build a 3-day streak again after a missed day.",
      earned: hasComeback(f.streakDays),
    },
  ];
}
