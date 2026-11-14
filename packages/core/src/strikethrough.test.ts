import { describe, expect, it } from "vitest";
import {
  applyStrikethrough,
  hasStrikethroughBlocks,
  removeStrikethroughBlocks,
  struckRanges,
} from "./strikethrough";

describe("applyStrikethrough", () => {
  it("wraps a plain selection", () => {
    expect(applyStrikethrough("hello world", 0, 5)).toBe("~~hello~~ world");
  });

  it("merges with an adjacent block on the left", () => {
    expect(applyStrikethrough("~~hello~~ world", 10, 15)).toBe("~~hello world~~");
  });

  it("merges with blocks on both sides", () => {
    expect(applyStrikethrough("~~a~~ b ~~c~~", 5, 8)).toBe("~~a b c~~");
  });

  it("does nothing for an empty selection", () => {
    expect(applyStrikethrough("hello", 2, 2)).toBe("hello");
  });
});

describe("removeStrikethroughBlocks", () => {
  it("keeps only the text that survived the edit", () => {
    expect(removeStrikethroughBlocks("keep ~~cut this~~ and keep")).toBe("keep and keep");
    expect(hasStrikethroughBlocks("keep ~~cut~~")).toBe(true);
    expect(hasStrikethroughBlocks("keep cut")).toBe(false);
  });
});

describe("struckRanges", () => {
  it("returns the inner range so the editor can strike without showing markers", () => {
    expect(struckRanges("keep ~~cut~~ end")).toEqual([{ start: 7, end: 10 }]);
  });
});
