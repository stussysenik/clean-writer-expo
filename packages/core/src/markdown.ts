/**
 * A deliberately small Markdown reader for the preview surface.
 *
 * The web app renders Markdown with react-markdown. On native the port keeps
 * the same visible grammar — headings, quotes, lists, todo items, fenced code,
 * rules, bold/italic/strike/code/links — using a pure parser so the preview is
 * testable and the editor's own heading detection can share it.
 */

export type InlineStyle = "bold" | "italic" | "strike" | "code" | "link";

export type InlineRun = {
  text: string;
  styles: InlineStyle[];
  href?: string;
};

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3 | 4; runs: InlineRun[] }
  | { type: "paragraph"; runs: InlineRun[] }
  | { type: "quote"; runs: InlineRun[] }
  | { type: "list"; ordered: boolean; items: InlineRun[][] }
  | { type: "todo"; checked: boolean; runs: InlineRun[] }
  | { type: "code"; text: string }
  | { type: "rule" };

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`|\[[^\]]+\]\([^)\s]+\))/g;

/** Split a line of Markdown into styled runs. */
export function parseInline(text: string): InlineRun[] {
  if (!text) return [];
  const runs: InlineRun[] = [];
  let cursor = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const value = match[0];
    const start = match.index ?? 0;

    if (start > cursor) {
      runs.push({ text: text.slice(cursor, start), styles: [] });
    }

    if (value.startsWith("**") || value.startsWith("__")) {
      runs.push({ text: value.slice(2, -2), styles: ["bold"] });
    } else if (value.startsWith("~~")) {
      runs.push({ text: value.slice(2, -2), styles: ["strike"] });
    } else if (value.startsWith("`")) {
      runs.push({ text: value.slice(1, -1), styles: ["code"] });
    } else if (value.startsWith("[")) {
      const split = value.indexOf("](");
      runs.push({
        text: value.slice(1, split),
        styles: ["link"],
        href: value.slice(split + 2, -1),
      });
    } else {
      runs.push({ text: value.slice(1, -1), styles: ["italic"] });
    }

    cursor = start + value.length;
  }

  if (cursor < text.length) {
    runs.push({ text: text.slice(cursor), styles: [] });
  }

  return runs.filter((run) => run.text.length > 0);
}

function isBlank(line: string): boolean {
  return line.trim().length === 0;
}

/** Parse a document into renderable blocks. */
export function parseMarkdown(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  let index = 0;

  while (index < lines.length) {
    const line = lines[index]!;

    if (isBlank(line)) {
      index += 1;
      continue;
    }

    if (/^\s*```/.test(line)) {
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !/^\s*```/.test(lines[index]!)) {
        code.push(lines[index]!);
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = Math.min(4, heading[1]!.length) as 1 | 2 | 3 | 4;
      blocks.push({ type: "heading", level, runs: parseInline(heading[2]!.trim()) });
      index += 1;
      continue;
    }

    if (/^\s*(?:---|\*\*\*|___)\s*$/.test(line)) {
      blocks.push({ type: "rule" });
      index += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index]!)) {
        quote.push(lines[index]!.replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", runs: parseInline(quote.join(" ")) });
      continue;
    }

    const todo = line.match(/^\s*[-*]\s+\[([ xX])\]\s?(.*)$/);
    if (todo) {
      blocks.push({
        type: "todo",
        checked: todo[1]!.toLowerCase() === "x",
        runs: parseInline(todo[2]!),
      });
      index += 1;
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items: InlineRun[][] = [];
      const pattern = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/;

      while (index < lines.length && pattern.test(lines[index]!)) {
        items.push(parseInline(lines[index]!.replace(pattern, "")));
        index += 1;
      }

      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const paragraph: string[] = [];
    while (
      index < lines.length &&
      !isBlank(lines[index]!) &&
      !/^(#{1,4})\s/.test(lines[index]!) &&
      !/^\s*>/.test(lines[index]!) &&
      !/^\s*```/.test(lines[index]!) &&
      !/^\s*(?:[-*+]\s+|\d+[.)]\s+)/.test(lines[index]!)
    ) {
      paragraph.push(lines[index]!);
      index += 1;
    }

    blocks.push({ type: "paragraph", runs: parseInline(paragraph.join(" ")) });
  }

  return blocks;
}
