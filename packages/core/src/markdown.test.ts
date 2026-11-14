import { describe, expect, it } from "vitest";
import { parseInline, parseMarkdown } from "./markdown";

describe("parseInline", () => {
  it("keeps text and styles in order", () => {
    expect(parseInline("a **bold** and *soft* word")).toEqual([
      { text: "a ", styles: [] },
      { text: "bold", styles: ["bold"] },
      { text: " and ", styles: [] },
      { text: "soft", styles: ["italic"] },
      { text: " word", styles: [] },
    ]);
  });

  it("reads links, code and strike", () => {
    expect(parseInline("[site](https://example.com) `x` ~~gone~~")).toEqual([
      { text: "site", styles: ["link"], href: "https://example.com" },
      { text: " ", styles: [] },
      { text: "x", styles: ["code"] },
      { text: " ", styles: [] },
      { text: "gone", styles: ["strike"] },
    ]);
  });
});

describe("parseMarkdown", () => {
  it("splits headings, quotes, lists, todos and rules", () => {
    const blocks = parseMarkdown(
      [
        "# Title",
        "",
        "> a quote",
        "",
        "- one",
        "- two",
        "",
        "- [x] done",
        "",
        "---",
        "",
        "```",
        "const x = 1;",
        "```",
        "",
        "A paragraph.",
      ].join("\n"),
    );

    expect(blocks.map((block) => block.type)).toEqual([
      "heading",
      "quote",
      "list",
      "todo",
      "rule",
      "code",
      "paragraph",
    ]);
  });

  it("keeps ordered lists distinct", () => {
    const blocks = parseMarkdown("1. one\n2. two");
    expect(blocks[0]).toMatchObject({ type: "list", ordered: true });
  });

  it("returns no blocks for empty input", () => {
    expect(parseMarkdown("")).toEqual([]);
  });
});
