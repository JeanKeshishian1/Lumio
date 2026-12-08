import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The part of the Workers AI binding the app uses. */
type AiBinding = {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
};

/**
 * The Worker's Workers AI binding (`AI` in wrangler.jsonc), or undefined
 * where there is none (tests, local dev without Cloudflare). No keys: the
 * binding runs on the account that hosts the Worker.
 */
export function getAi(): AiBinding | undefined {
  try {
    const env = getCloudflareContext().env as unknown as { AI?: AiBinding };
    return env.AI && typeof env.AI.run === "function" ? env.AI : undefined;
  } catch {
    return undefined;
  }
}
