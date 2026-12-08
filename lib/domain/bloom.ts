/**
 * Papatya grows with the learner (docs/PLAN.md 3.12): the daisy blooms a
 * little more at higher levels, and levels unlock costumes. The owner asked
 * for the costumes to be deliberately silly, never cool or pretty. Pure.
 */

export type BloomStage = {
  /** 0 = sprout … 4 = champion bloom. */
  stage: number;
  name: string;
  /** From this level on. */
  fromLevel: number;
  petals: number;
  /** Petal length (SVG units, the default daisy is 11). */
  petalLength: number;
  /** A second, inner ring of petals. */
  innerRing: boolean;
  /** Little sparkles around the flower. */
  sparkles: boolean;
};

export const BLOOM_STAGES: readonly BloomStage[] = [
  {
    stage: 0,
    name: "Sprout",
    fromLevel: 1,
    petals: 5,
    petalLength: 8,
    innerRing: false,
    sparkles: false,
  },
  {
    stage: 1,
    name: "Bud",
    fromLevel: 2,
    petals: 7,
    petalLength: 9.5,
    innerRing: false,
    sparkles: false,
  },
  {
    stage: 2,
    name: "Daisy",
    fromLevel: 4,
    petals: 10,
    petalLength: 11,
    innerRing: false,
    sparkles: false,
  },
  {
    stage: 3,
    name: "Full bloom",
    fromLevel: 7,
    petals: 12,
    petalLength: 11.5,
    innerRing: true,
    sparkles: false,
  },
  {
    stage: 4,
    name: "Champion bloom",
    fromLevel: 11,
    petals: 14,
    petalLength: 12,
    innerRing: true,
    sparkles: true,
  },
];

/** The default look where no level is known (error pages, signed out). */
export const DEFAULT_BLOOM = BLOOM_STAGES[2];

/** How far Papatya has bloomed at a level. */
export function bloomFor(level: number): BloomStage {
  let current = BLOOM_STAGES[0];
  for (const stage of BLOOM_STAGES) {
    if (level >= stage.fromLevel) current = stage;
  }
  return current;
}

/** The next stage and the level it comes at, or undefined at the top. */
export function nextBloom(level: number): BloomStage | undefined {
  return BLOOM_STAGES.find((s) => s.fromLevel > level);
}

export const COSTUME_IDS = [
  "cone",
  "moustache",
  "clown-nose",
  "nerd-glasses",
  "unibrow",
  "propeller",
  "sock",
  "bucket",
  "tinfoil",
  "dunce",
] as const;

export type CostumeId = (typeof COSTUME_IDS)[number];

export type Costume = {
  id: CostumeId;
  name: string;
  unlockLevel: number;
  /** One silly line about it. */
  blurb: string;
};

/** Every costume, in unlock order. All of them are embarrassing on purpose. */
export const COSTUMES: readonly Costume[] = [
  {
    id: "cone",
    name: "Traffic cone",
    unlockLevel: 2,
    blurb: "Found it on the road. Wears it with pride.",
  },
  {
    id: "moustache",
    name: "Dad moustache",
    unlockLevel: 3,
    blurb: "Tells jokes nobody asked for.",
  },
  {
    id: "clown-nose",
    name: "Clown nose",
    unlockLevel: 4,
    blurb: "Honks. Has no further notes.",
  },
  {
    id: "nerd-glasses",
    name: "Taped glasses",
    unlockLevel: 5,
    blurb: "Held together by tape and hope.",
  },
  {
    id: "unibrow",
    name: "Unibrow",
    unlockLevel: 6,
    blurb: "One brow. Twice the focus.",
  },
  {
    id: "propeller",
    name: "Propeller beanie",
    unlockLevel: 7,
    blurb: "Ready for take-off. Not really.",
  },
  {
    id: "sock",
    name: "Sock on the head",
    unlockLevel: 8,
    blurb: "It was clean. Probably.",
  },
  {
    id: "bucket",
    name: "Bucket",
    unlockLevel: 10,
    blurb: "A bucket. On a flower. Why not.",
  },
  {
    id: "tinfoil",
    name: "Tinfoil hat",
    unlockLevel: 12,
    blurb: "Blocks distractions. Allegedly.",
  },
  {
    id: "dunce",
    name: "Dunce cap",
    unlockLevel: 15,
    blurb: "The final reward. You earned it.",
  },
];

/** Whether a costume is unlocked at a level. */
export function isUnlocked(id: CostumeId, level: number): boolean {
  const costume = COSTUMES.find((c) => c.id === id);
  return costume !== undefined && level >= costume.unlockLevel;
}

/** A saved costume choice, kept only if it is a known, unlocked costume. */
export function parseCostume(
  raw: string | null,
  level: number,
): CostumeId | undefined {
  const id = COSTUME_IDS.find((c) => c === raw);
  return id && isUnlocked(id, level) ? id : undefined;
}
