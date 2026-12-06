/**
 * How a section's topics split into chapters (docs/PLAN.md 2): runs of 3
 * consecutive topics. A remainder of 1 joins the last chapter (a chapter of 4);
 * a remainder of 2 forms its own chapter of 2. A section of 2 or 3 topics is a
 * single chapter.
 */
export function chapterSizes(topicCount: number): number[] {
  if (!Number.isInteger(topicCount) || topicCount < 2) {
    throw new RangeError(
      `A section needs at least 2 topics, got ${topicCount}`,
    );
  }
  if (topicCount <= 3) return [topicCount];

  const sizes = Array<number>(Math.floor(topicCount / 3)).fill(3);
  const remainder = topicCount % 3;
  if (remainder === 1) sizes[sizes.length - 1] = 4;
  if (remainder === 2) sizes.push(2);
  return sizes;
}
