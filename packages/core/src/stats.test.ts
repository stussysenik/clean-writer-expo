import { afterEach, describe, expect, it, vi } from "vitest";
import { countCharacters, countWords, summarize } from "./stats";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("countWords", () => {
  it("returns zero for empty and whitespace-only text", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   \n\t")).toBe(0);
  });

  it("counts words separated by punctuation and whitespace", () => {
    expect(countWords("Hello, world!")).toBe(2);
    expect(countWords("one\ntwo\tthree")).toBe(3);
  });

  it("keeps contractions together", () => {
    expect(countWords("don't stop")).toBe(2);
  });

  it("handles accented text", () => {
    expect(countWords("naïve café")).toBe(2);
  });

  it("does not count emoji as words", () => {
    expect(countWords("🙂")).toBe(0);
  });

  it("falls back when Intl.Segmenter is unavailable", () => {
    vi.stubGlobal("Intl", {});
    expect(countWords("naïve café")).toBe(2);
  });
});

describe("countCharacters", () => {
  it("counts user-perceived characters", () => {
    expect(countCharacters("café")).toBe(4);
    expect(countCharacters("🙂")).toBe(1);
  });
});

describe("summarize", () => {
  it("returns zeroed stats for empty text", () => {
    expect(summarize("")).toEqual({ words: 0, characters: 0, lines: 0 });
  });

  it("counts words, characters, and lines together", () => {
    expect(summarize("one two\nthree")).toEqual({
      words: 3,
      characters: 13,
      lines: 2,
    });
  });

  it("counts a trailing newline as an empty line", () => {
    expect(summarize("one\n").lines).toBe(2);
  });
});
