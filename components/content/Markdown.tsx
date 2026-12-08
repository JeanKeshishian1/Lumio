import { Fragment } from "react";

import { parseMarkdown, type Inline } from "@/lib/content/markdown";

/**
 * Renders content Markdown (see lib/content/markdown.ts) with Papatya's
 * styles. Tables scroll sideways on narrow screens instead of squashing.
 */
export function Markdown({ source }: { source: string }) {
  return (
    <div className="flex flex-col gap-4 leading-relaxed">
      {parseMarkdown(source).map((block, i) => {
        switch (block.kind) {
          case "paragraph":
            return (
              <p key={i}>
                <InlineText nodes={block.children} />
              </p>
            );
          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List
                key={i}
                start={block.ordered ? block.start : undefined}
                className={`marker:text-accent-strong flex flex-col gap-1.5 pl-6 ${
                  block.ordered ? "list-decimal marker:font-bold" : "list-disc"
                }`}
              >
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">
                    <InlineText nodes={item} />
                  </li>
                ))}
              </List>
            );
          }
          case "table":
            return (
              <div
                key={i}
                tabIndex={0}
                role="region"
                aria-label="Table, scrolls sideways"
                className="border-border -mx-1 overflow-x-auto rounded-2xl border"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-accent-soft">
                    <tr>
                      {block.header.map((cell, j) => (
                        <th
                          key={j}
                          scope="col"
                          className="px-3 py-2.5 font-bold first:pl-4"
                        >
                          <InlineText nodes={cell} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, j) => (
                      <tr key={j} className="border-border border-t">
                        {row.map((cell, k) =>
                          k === 0 ? (
                            <th
                              key={k}
                              scope="row"
                              className="px-3 py-2.5 pl-4 font-semibold"
                            >
                              <InlineText nodes={cell} />
                            </th>
                          ) : (
                            <td key={k} className="px-3 py-2.5 align-top">
                              <InlineText nodes={cell} />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}

function InlineText({ nodes }: { nodes: Inline[] }) {
  return nodes.map((node, i) => {
    switch (node.kind) {
      case "text":
        return <Fragment key={i}>{node.text}</Fragment>;
      case "strong":
        return (
          <strong key={i} className="text-accent-strong font-bold">
            <InlineText nodes={node.children} />
          </strong>
        );
      case "em":
        return (
          <em key={i}>
            <InlineText nodes={node.children} />
          </em>
        );
    }
  });
}
