/**
 * Boss battles (docs/PLAN.md 3.14). Each section exam is a boss, and each
 * subject's mock exam is that subject's final boss. The boss has as many hit
 * points as right answers needed to pass, so every right answer lands one
 * hit and the boss goes down exactly when the exam is passed.
 *
 * Pure: the quiz runner passes in what has been answered so far.
 */
import { isPass } from "@/lib/quiz/draw";

/** How a boss is drawn (components/fun/Boss.tsx). */
export type BossLook =
  | "weed"
  | "worm"
  | "gut"
  | "helix"
  | "mole"
  | "golem"
  | "ring"
  | "overlord-bio"
  | "overlord-chem";

/** The theme colour of the boss's body. */
export type BossTint = "success" | "warn" | "danger" | "accent" | "ice";

export type Boss = {
  name: string;
  /** Said under the name: "the Tangled Weed". */
  epithet: string;
  look: BossLook;
  tint: BossTint;
  /** Shown when the boss appears. */
  intro: string;
  /** Said after a wrong answer; gentle villain banter, not a roast. */
  taunts: readonly string[];
  /** Said after a right answer. */
  hurt: readonly string[];
  /** Said when it goes down. */
  defeat: string;
  /** Final bosses guard a whole subject. */
  final?: boolean;
};

const HURT = [
  "Ow! Lucky guess.",
  "Hey, that stung!",
  "Hmph. A scratch.",
  "Stop knowing things!",
  "That one actually hurt.",
] as const;

/** Bosses by section ID, plus a final boss by subject ID. */
export const BOSSES: Readonly<Record<string, Boss>> = {
  "bio.botany": {
    name: "Thornwick",
    epithet: "the Tangled Weed",
    look: "weed",
    tint: "success",
    intro: "You think you know plants? I AM a plant. A very rude one.",
    taunts: [
      "My roots run deeper than your revision.",
      "Ha! Photosynthesise THAT.",
      "Wrong! I grow stronger on your mistakes.",
    ],
    hurt: [...HURT, "My leaves! My beautiful leaves!"],
    defeat: "Pulled out by the roots… I'll be back next spring.",
  },
  "bio.zoology": {
    name: "Sir Wriggles",
    epithet: "the Parasite Prince",
    look: "worm",
    tint: "warn",
    intro: "Every phylum bows to me. Will you?",
    taunts: [
      "Wriggle wriggle, wrong answer.",
      "Even a sponge knew that one.",
      "My host thanks you for the snack.",
    ],
    hurt: [...HURT, "Not the segments!"],
    defeat: "Defeated by a vertebrate… how embarrassing.",
  },
  "bio.body": {
    name: "Grumbletum",
    epithet: "the Gut Goblin",
    look: "gut",
    tint: "danger",
    intro: "I've got 37 trillion cells and they all hate exams.",
    taunts: [
      "That answer gave me indigestion. Of the good kind.",
      "Burp. Wrong.",
      "Your neurons fired, but they missed.",
    ],
    hurt: [...HURT, "Right in the duodenum!"],
    defeat: "Ugh… I need a lie-down and an antacid.",
  },
  "bio.general": {
    name: "Mutato",
    epithet: "the Twisted Helix",
    look: "helix",
    tint: "accent",
    intro: "I've rewritten my own genes just to beat you.",
    taunts: [
      "A point mutation in your answer!",
      "Recessive thinking, that.",
      "Natural selection favours me today.",
    ],
    hurt: [...HURT, "You're unzipping me!"],
    defeat: "Repaired… by a learner… impossible.",
  },
  "chem.general": {
    name: "Molezilla",
    epithet: "the Avogadro Beast",
    look: "mole",
    tint: "warn",
    intro: "I am 6.02 × 10²³ times scarier than you think.",
    taunts: [
      "Check your units, tiny human.",
      "Wrong! Your answer has no significant figures of sense.",
      "Equilibrium shifts in MY favour.",
    ],
    hurt: [...HURT, "You balanced my equation!"],
    defeat: "Dissolved… completely… at room temperature.",
  },
  "chem.inorganic": {
    name: "Rustbeard",
    epithet: "the Iron Golem",
    look: "golem",
    tint: "ice",
    intro: "Metals, non-metals, salts. I'm made of all of them.",
    taunts: [
      "Clang! Wrong.",
      "You've oxidised your chances.",
      "My electrons stay right where they are.",
    ],
    hurt: [...HURT, "You're reducing me!"],
    defeat: "Corroded… into a small, sad pile of rust.",
  },
  "chem.organic": {
    name: "Benzebub",
    epithet: "the Ring Lord",
    look: "ring",
    tint: "accent",
    intro: "Six carbons, one crown, zero mercy.",
    taunts: [
      "My electrons are delocalised. Your answer is just lost.",
      "Wrong functional group, wrong life choices.",
      "Ha! Substitute that.",
    ],
    hurt: [...HURT, "You broke my double bond!"],
    defeat: "My ring… is open… I'm just a chain now.",
  },
  bio: {
    name: "The Biology Overlord",
    epithet: "final boss of Biology",
    look: "overlord-bio",
    tint: "success",
    intro: "Every cell, every organ, every species. Show me what you've got.",
    taunts: [
      "The kingdom of life rejects that answer.",
      "Even my mitochondria are laughing.",
      "Wrong. The real exam won't be this kind.",
    ],
    hurt: [...HURT, "You've studied. I can tell. I hate it."],
    defeat: "The Overlord falls. Biology is yours.",
    final: true,
  },
  chem: {
    name: "The Chemistry Overlord",
    epithet: "final boss of Chemistry",
    look: "overlord-chem",
    tint: "ice",
    intro: "Every element, every reaction. I've been expecting you.",
    taunts: [
      "That answer is not stoichiometrically possible.",
      "Your reaction yield: zero.",
      "Wrong. The periodic table weeps.",
    ],
    hurt: [...HURT, "A catalyst of pain!"],
    defeat: "The Overlord breaks down into its elements. Chemistry is yours.",
    final: true,
  },
};

export function bossFor(scopeId: string): Boss | undefined {
  return BOSSES[scopeId];
}

/** Right answers needed to pass a quiz of `asked` questions. */
export function bossMaxHp(asked: number): number {
  let hits = 0;
  while (hits < asked && !isPass(hits / asked)) hits += 1;
  return Math.max(1, hits);
}

export type BossHealth = {
  /** Hit points left, never below 0. */
  hp: number;
  max: number;
  /** hp ÷ max, for the health bar. */
  fraction: number;
  defeated: boolean;
  /** Not enough questions are left to land the hits still needed. */
  escaped: boolean;
};

/**
 * The boss's health after `right` right answers out of `answered`, in a
 * quiz of `asked` questions.
 */
export function bossHealth(
  right: number,
  answered: number,
  asked: number,
): BossHealth {
  const max = bossMaxHp(asked);
  const hp = Math.max(0, max - right);
  const defeated = hp === 0;
  return {
    hp,
    max,
    fraction: hp / max,
    defeated,
    escaped: !defeated && asked - answered < hp,
  };
}

/** A line from `lines`, the same one for the same `n`. */
export function bossLine(lines: readonly string[], n: number): string {
  return lines[((n % lines.length) + lines.length) % lines.length];
}
