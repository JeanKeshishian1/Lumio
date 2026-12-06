import { z } from "zod";

import type { Given } from "./grade";

/**
 * Checks a Given that arrived from the browser before it's graded or
 * saved: server actions are public endpoints, so nothing is trusted.
 */
const index = z.int().nonnegative().max(20);
const short = z.string().max(200);

export const GivenSchema: z.ZodType<Given> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("single"), value: index }),
  z.object({ type: z.literal("multiple"), value: z.array(index).max(8) }),
  z.object({ type: z.literal("true_false"), value: z.boolean() }),
  z.object({ type: z.literal("matching"), value: z.array(index).max(8) }),
  z.object({ type: z.literal("ordering"), value: z.array(index).max(8) }),
  z.object({ type: z.literal("fill_blank"), value: short }),
  z.object({ type: z.literal("numeric"), value: short }),
  z.object({ type: z.literal("multi_step"), value: z.array(short).max(5) }),
]);

export const SubmittedAnswersSchema = z
  .array(z.object({ questionId: z.string().max(60), given: GivenSchema }))
  .min(1)
  .max(60);

export type SubmittedAnswer = z.infer<typeof SubmittedAnswersSchema>[number];
