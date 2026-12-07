/**
 * npm run content:check [-- --require-all]
 *
 * Validates everything under content/ (docs/PLAN.md 6, step 3). The rules
 * live in lib/content/check.ts; this script only reads files and prints.
 * --require-all also fails when a syllabus topic has no content file yet.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  checkContent,
  type ContentFile,
  type RegistryEntry,
} from "@/lib/content/check";
import { quizBankFiles, topicFiles } from "@/lib/content/registry";

const CONTENT = path.join(process.cwd(), "content");

function jsonFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => path.join(entry.parentPath, entry.name));
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

async function resolveRegistry(
  files: Record<string, () => Promise<{ default: unknown }>>,
): Promise<RegistryEntry[]> {
  return Promise.all(
    Object.entries(files).map(async ([key, load]) => {
      try {
        const { default: data } = await load();
        const id = (data as { id?: unknown } | null)?.id;
        return { key, id: typeof id === "string" ? id : undefined };
      } catch (error) {
        return { key, error: (error as Error).message.split("\n")[0] };
      }
    }),
  );
}

async function main() {
  const files: ContentFile[] = [];
  for (const file of jsonFiles(CONTENT)) {
    const relative = path.relative(CONTENT, file).split(path.sep).join("/");
    if (relative === "syllabus.json") continue;
    try {
      files.push({ path: relative, data: readJson(file) });
    } catch (error) {
      files.push({ path: relative, data: undefined });
      console.error(
        `✗ ${relative}: not valid JSON (${(error as Error).message})`,
      );
      process.exitCode = 1;
    }
  }

  const figuresDir = path.join(CONTENT, "figures");
  const result = checkContent({
    syllabus: readJson(path.join(CONTENT, "syllabus.json")),
    files,
    registry: {
      topics: await resolveRegistry(topicFiles),
      quizBanks: await resolveRegistry(quizBankFiles),
    },
    figures: Object.fromEntries(
      (existsSync(figuresDir) ? readdirSync(figuresDir) : [])
        .sort()
        .map((name) => [
          name,
          readFileSync(path.join(figuresDir, name), "utf8"),
        ]),
    ),
    requireAllTopics: process.argv.includes("--require-all"),
  });

  for (const warning of result.warnings) console.warn(`! ${warning}`);
  for (const error of result.errors) console.error(`✗ ${error}`);

  const { topics, topicFiles: written, reviewed, quizBanks } = result.summary;
  console.log(
    `\ncontent:check: ${written}/${topics} topics written (${reviewed} reviewed), ` +
      `${quizBanks} quiz banks, ${result.errors.length} errors, ${result.warnings.length} warnings`,
  );
  if (result.errors.length) process.exitCode = 1;
}

void main();
