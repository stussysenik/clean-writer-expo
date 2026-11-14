/**
 * Strikethrough editing — the app's "strike to keep the shape, clean to remove
 * it" writing tool. Ported verbatim in behavior from clean-writer so a draft
 * edited on the phone matches one edited on the web.
 */

const MARKER = "~~";
const MARKER_LENGTH = MARKER.length;
const STRIKETHROUGH_BLOCK_REGEX = /~~(?:[^~]|~(?!~))+~~/g;
const STRIKETHROUGH_BLOCK_TEST_REGEX = /~~(?:[^~]|~(?!~))+~~/;

export function stripStrikethroughMarkers(text: string): string {
  return text.replace(/~~/g, "");
}

export function hasStrikethroughBlocks(text: string): boolean {
  return STRIKETHROUGH_BLOCK_TEST_REGEX.test(text);
}

export function removeStrikethroughBlocks(text: string): string {
  return text
    .replace(STRIKETHROUGH_BLOCK_REGEX, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]+$/g, "");
}

function findStrikethroughRegion(
  content: string,
  position: number,
): { start: number; end: number } | null {
  const regex = /~~([^~]+)~~/g;
  let match: RegExpExecArray | null = regex.exec(content);

  while (match !== null) {
    const regionStart = match.index;
    const regionEnd = match.index + match[0].length;
    if (position >= regionStart && position <= regionEnd) {
      return { start: regionStart, end: regionEnd };
    }
    match = regex.exec(content);
  }

  return null;
}

/**
 * Wrap a selection in `~~`, merging with any adjacent or overlapping struck
 * region so `~~a~~ b ~~c~~` becomes one block instead of three.
 */
export function applyStrikethrough(
  content: string,
  selectionStart: number,
  selectionEnd: number,
): string {
  const start = Math.max(0, Math.min(content.length, selectionStart));
  const end = Math.max(0, Math.min(content.length, selectionEnd));
  if (start === end) return content;

  const leftRegion = findStrikethroughRegion(content, start - 1);
  const rightRegion = findStrikethroughRegion(content, end);
  const startRegion = findStrikethroughRegion(content, start);
  const endRegion = findStrikethroughRegion(content, end - 1);

  let finalStart = start;
  let finalEnd = end;

  if (leftRegion) finalStart = leftRegion.start;
  if (startRegion && startRegion.start < finalStart) finalStart = startRegion.start;
  if (rightRegion) finalEnd = rightRegion.end;
  if (endRegion && endRegion.end > finalEnd) finalEnd = endRegion.end;

  const textToWrap = content.substring(finalStart, finalEnd);
  const cleanText = stripStrikethroughMarkers(textToWrap);
  const before = content.substring(0, finalStart);
  const after = content.substring(finalEnd);

  return before + MARKER + cleanText + MARKER + after;
}

export function isFullyStruckThrough(
  content: string,
  selectionStart: number,
  selectionEnd: number,
): boolean {
  const hasOpenMarker =
    content.substring(selectionStart - MARKER_LENGTH, selectionStart) === MARKER;
  const hasCloseMarker = content.substring(selectionEnd, selectionEnd + MARKER_LENGTH) === MARKER;

  if (!hasOpenMarker || !hasCloseMarker) return false;
  return !content.substring(selectionStart, selectionEnd).includes(MARKER);
}

export function removeStrikethrough(
  content: string,
  selectionStart: number,
  selectionEnd: number,
): string {
  const before = content.substring(0, selectionStart - MARKER_LENGTH);
  const selectedText = content.substring(selectionStart, selectionEnd);
  const after = content.substring(selectionEnd + MARKER_LENGTH);

  return before + selectedText + after;
}

/**
 * Ranges of struck text for rendering. The editor draws the marker-free text
 * and strikes the run, so `~~` never appears on the page.
 */
export type StruckRange = { start: number; end: number };

export function struckRanges(content: string): StruckRange[] {
  const ranges: StruckRange[] = [];
  const regex = /~~([^~]+)~~/g;
  let match = regex.exec(content);

  while (match !== null) {
    const innerStart = match.index + MARKER_LENGTH;
    ranges.push({ start: innerStart, end: innerStart + match[1]!.length });
    match = regex.exec(content);
  }

  return ranges;
}
