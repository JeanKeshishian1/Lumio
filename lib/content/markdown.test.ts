import { describe, expect, it } from "vitest";

import { parseInline, parseMarkdown } from "./markdown";

const t = (text: string) => ({ kind: "text", text });

describe("parseInline", () => {
  it("reads bold and italic, and leaves underscores alone", () => {
    expect(parseInline("a **mole** of *gas*, V_m")).toEqual([
      t("a "),
      { kind: "strong", children: [t("mole")] },
      t(" of "),
      { kind: "em", children: [t("gas")] },
      t(", V_m"),
    ]);
  });

  it("nests italic inside bold", () => {
    expect(parseInline("**a *b* c**")).toEqual([
      {
        kind: "strong",
        children: [t("a "), { kind: "em", children: [t("b")] }, t(" c")],
      },
    ]);
  });

  it("keeps stray stars as text", () => {
    expect(parseInline("2 * 3 and **open")).toEqual([t("2 * 3 and **open")]);
  });
});

describe("parseMarkdown", () => {
  it("splits paragraphs and joins wrapped lines", () => {
    expect(parseMarkdown("One\ntwo.\n\nThree.")).toEqual([
      { kind: "paragraph", children: [t("One two.")] },
      { kind: "paragraph", children: [t("Three.")] },
    ]);
  });

  it("reads bullet and numbered lists", () => {
    expect(parseMarkdown("- a\n* b\n\n2. c\n3. d")).toEqual([
      { kind: "list", ordered: false, start: 1, items: [[t("a")], [t("b")]] },
      { kind: "list", ordered: true, start: 2, items: [[t("c")], [t("d")]] },
    ]);
  });

  it("reads a table with a header row", () => {
    const md = "| Feature | Monocots |\n|---|---|\n| Cotyledons | **One** |";
    expect(parseMarkdown(md)).toEqual([
      {
        kind: "table",
        header: [[t("Feature")], [t("Monocots")]],
        rows: [[[t("Cotyledons")], [{ kind: "strong", children: [t("One")] }]]],
      },
    ]);
  });

  it("treats a pipe line without a separator as a paragraph", () => {
    expect(parseMarkdown("| not a table |")[0].kind).toBe("paragraph");
  });
});

describe("content explanations", () => {
  it("use only the Markdown this reader understands", async () => {
    const { topicFiles } = await import("./registry");
    const { loadTopic } = await import("./files");
    const leftovers: string[] = [];
    const walk = (nodes: ReturnType<typeof parseInline>, where: string) => {
      for (const node of nodes) {
        if (node.kind !== "text") walk(node.children, where);
        else if (/\*\*|^#|<\w/.test(node.text)) leftovers.push(where);
      }
    };
    for (const id of Object.keys(topicFiles)) {
      const topic = (await loadTopic(id))!;
      for (const section of topic.explanation.sections) {
        const where = `${id} › ${section.heading}`;
        for (const block of parseMarkdown(section.body)) {
          if (block.kind === "paragraph") {
            walk(block.children, where);
            if (
              block.children.some(
                (n) => n.kind === "text" && n.text.trim().startsWith("|"),
              )
            )
              leftovers.push(`${where} (broken table)`);
          } else if (block.kind === "list") {
            block.items.forEach((item) => walk(item, where));
          } else {
            [block.header, ...block.rows]
              .flat()
              .forEach((cell) => walk(cell, where));
          }
        }
      }
    }
    expect(leftovers).toEqual([]);
  });
});
