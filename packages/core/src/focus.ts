/**
 * Focus modes: the writer's cursor frames one unit and the rest recedes.
 * Ported from the web app's focus navigation, expressed as pure ranges so the
 * same function can dim text, move the caret, and count a selection.
 */

export type FocusMode = "none" | "word" | "sentence" | "paragraph";

export const FOCUS_ORDER: FocusMode[] = ["none", "word", "sentence", "paragraph"];

export function nextFocusMode(mode: FocusMode): FocusMode {
  const index = FOCUS_ORDER.indexOf(mode);
  return FOCUS_ORDER[(index + 1) % FOCUS_ORDER.length]!;
}

export type TextRange = { start: number; end: number };

const WORD_CHAR = /[\p{L}\p{N}'’\-]/u;
const SENTENCE_END = /[.!?]/;

function clampOffset(text: string, offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  return Math.max(0, Math.min(text.length, Math.trunc(offset)));
}

export function focusRangeAt(text: string, offset: number, mode: FocusMode): TextRange | null {
  if (mode === "none" || text.length === 0) return null;
  const at = clampOffset(text, offset);

  if (mode === "word") {
    let start = at;
    let end = at;
    while (start > 0 && WORD_CHAR.test(text[start - 1]!)) start -= 1;
    while (end < text.length && WORD_CHAR.test(text[end]!)) end += 1;
    return start === end ? null : { start, end };
  }

  if (mode === "sentence") {
    let start = at;
    while (start > 0) {
      const previous = text[start - 1]!;
      if (SENTENCE_END.test(previous) || previous === "\n") break;
      start -= 1;
    }
    let end = at;
    while (end < text.length) {
      const current = text[end]!;
      if (SENTENCE_END.test(current)) {
        end += 1;
        break;
      }
      if (current === "\n") break;
      end += 1;
    }
    while (start < end && /\s/.test(text[start]!)) start += 1;
    while (end > start && /\s/.test(text[end - 1]!) && text[end - 1] !== "\n") end -= 1;
    return start === end ? null : { start, end };
  }

  // paragraph: blank-line delimited, keeping inner newlines.
  let start = at;
  while (start > 0) {
    if (text.slice(Math.max(0, start - 2), start) === "\n\n") break;
    start -= 1;
  }
  let end = at;
  while (end < text.length) {
    if (text.slice(end, end + 2) === "\n\n") break;
    end += 1;
  }
  while (start < end && /\n/.test(text[start]!)) start += 1;
  while (end > start && /\n/.test(text[end - 1]!)) end -= 1;
  return start === end ? null : { start, end };
}

/**
 * Map a layout offset to a line index.
 *
 * The editor measures its styled backdrop with `onTextLayout`, which returns
 * rendered lines whose text may omit the closing newline. Walking those lines
 * against the source recovers each line's character range without measuring
 * font metrics — the smallest reliable way to place the caret on a phone.
 */
export function lineOffsets(lines: ReadonlyArray<{ text: string }>, content: string): TextRange[] {
  const ranges: TextRange[] = [];
  let cursor = 0;

  for (const line of lines) {
    const text = line.text ?? "";
    let start = content.indexOf(text, cursor);

    if (start === -1) {
      // Whitespace-only or collapsed line: advance by the rendered length.
      start = Math.min(content.length, cursor);
      const end = Math.min(content.length, start + text.length);
      ranges.push({ start, end });
      cursor = end;
      continue;
    }

    const end = start + text.length;
    ranges.push({ start, end });
    cursor = end;

    // Consume the newline that ended this rendered line.
    if (content[cursor] === "\n") cursor += 1;
  }

  return ranges;
}

export function lineIndexForOffset(ranges: readonly TextRange[], offset: number): number {
  if (ranges.length === 0) return 0;
  for (let index = ranges.length - 1; index >= 0; index -= 1) {
    const range = ranges[index]!;
    if (offset >= range.start) return index;
  }
  return 0;
}
