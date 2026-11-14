import { describe, expect, it } from "vitest";
import { contrastRatio } from "./color";
import { DEFAULT_THEME_ID, SYNTAX_KEYS, THEMES, getTheme } from "./theme";
import { generateThemeHighlights, generateThemeRhymeColors } from "./theme";

describe("theme presets", () => {
  it("ships Syntax and Paper, Syntax first", () => {
    expect(THEMES.map((theme) => theme.id)).toEqual(["syntax", "paper"]);
    expect(DEFAULT_THEME_ID).toBe("syntax");
    expect(getTheme("missing").id).toBe("syntax");
  });

  it("keeps the web app's Syntax inks exactly", () => {
    const syntax = getTheme("syntax");
    expect(syntax.highlight.noun).toBe("#140A1A");
    expect(syntax.highlight.pronoun).toBe("#FF00FF");
    expect(syntax.highlight.hashtag).toBe("#00E1D9");
    expect(syntax.background).toBe("#FDFDFD");
  });

  it("gives every paper ink at least 3:1 against white", () => {
    const paper = getTheme("paper");
    for (const key of SYNTAX_KEYS) {
      expect(contrastRatio(paper.highlight[key], paper.background)).toBeGreaterThanOrEqual(3.19);
    }
  });
});

describe("generators", () => {
  it("is deterministic", () => {
    expect(generateThemeHighlights("#FFFFFF")).toEqual(generateThemeHighlights("#FFFFFF"));
    expect(generateThemeRhymeColors("#FFFFFF")).toHaveLength(8);
  });
});
