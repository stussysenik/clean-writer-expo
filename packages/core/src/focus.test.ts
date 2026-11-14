import { describe, expect, it } from "vitest";
import { focusRangeAt, lineIndexForOffset, lineOffsets, nextFocusMode } from "./focus";

const TEXT = "The fox said nothing.\n\nIt was time.\nYou are responsible forever.";

describe("focusRangeAt", () => {
  it("frames the word under the cursor", () => {
    const range = focusRangeAt(TEXT, 5, "word");
    expect(range).toEqual({ start: 4, end: 7 });
    expect(TEXT.slice(range!.start, range!.end)).toBe("fox");
  });

  it("frames the sentence and includes its terminator", () => {
    const range = focusRangeAt(TEXT, 8, "sentence");
    expect(TEXT.slice(range!.start, range!.end)).toBe("The fox said nothing.");
  });

  it("frames one paragraph across blank lines", () => {
    const range = focusRangeAt(TEXT, 30, "paragraph");
    expect(TEXT.slice(range!.start, range!.end)).toBe("It was time.\nYou are responsible forever.");
  });

  it("returns null for none and empty text", () => {
    expect(focusRangeAt(TEXT, 5, "none")).toBeNull();
    expect(focusRangeAt("", 0, "word")).toBeNull();
  });
});

describe("lineOffsets", () => {
  const content = "one two\nthree four\n\nfive";

  it("maps rendered lines back to character ranges", () => {
    const ranges = lineOffsets(
      [{ text: "one two" }, { text: "three four" }, { text: "" }, { text: "five" }],
      content,
    );

    expect(ranges[0]).toEqual({ start: 0, end: 7 });
    expect(ranges[1]).toEqual({ start: 8, end: 18 });
    expect(ranges[3]).toEqual({ start: 20, end: 24 });
  });

  it("picks the line that contains an offset", () => {
    const ranges = lineOffsets([{ text: "one two" }, { text: "three four" }], content);
    expect(lineIndexForOffset(ranges, 0)).toBe(0);
    expect(lineIndexForOffset(ranges, 7)).toBe(0);
    expect(lineIndexForOffset(ranges, 9)).toBe(1);
  });

  it("falls back to the last line for out-of-range offsets", () => {
    const ranges = lineOffsets([{ text: "one" }, { text: "two" }], "one\ntwo");
    expect(lineIndexForOffset(ranges, 99)).toBe(1);
    expect(lineIndexForOffset([], 10)).toBe(0);
  });
});

describe("nextFocusMode", () => {
  it("cycles none → word → sentence → paragraph", () => {
    expect(nextFocusMode("none")).toBe("word");
    expect(nextFocusMode("word")).toBe("sentence");
    expect(nextFocusMode("sentence")).toBe("paragraph");
    expect(nextFocusMode("paragraph")).toBe("none");
  });
});
