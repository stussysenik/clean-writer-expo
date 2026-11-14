import { describe, expect, it } from "vitest";
import { analyze, classifyWord, normalizeToken, tokenize } from "./syntax";

describe("classifyWord", () => {
  it("tags the function words that carry the page's rhythm", () => {
    expect(classifyWord("The")).toBe("article");
    expect(classifyWord("you")).toBe("pronoun");
    expect(classifyWord("for")).toBe("preposition");
    expect(classifyWord("and")).toBe("conjunction");
    expect(classifyWord("wow")).toBe("interjection");
    expect(classifyWord("never")).toBe("adverb");
    expect(classifyWord("is")).toBe("verb");
    expect(classifyWord("important")).toBe("adjective");
  });

  it("falls back to noun, like the web app's tagger", () => {
    expect(classifyWord("rose")).toBe("noun");
    expect(classifyWord("fox")).toBe("noun");
    expect(classifyWord("Paris")).toBe("noun");
  });

  it("recognizes suffix families without swallowing their nouns", () => {
    expect(classifyWord("carefully")).toBe("adverb");
    expect(classifyWord("friendly")).toBe("adjective");
    expect(classifyWord("family")).toBe("noun");
    expect(classifyWord("writing")).toBe("verb");
    expect(classifyWord("building")).toBe("noun");
    expect(classifyWord("walked")).toBe("verb");
    expect(classifyWord("beautiful")).toBe("adjective");
    expect(classifyWord("possible")).toBe("adjective");
    expect(classifyWord("memory")).toBe("noun");
  });

  it("ignores tokens with no letters", () => {
    expect(classifyWord("123")).toBeNull();
    expect(classifyWord("—")).toBeNull();
  });
});

describe("normalizeToken", () => {
  it("folds typographic apostrophes and trims boundary punctuation", () => {
    expect(normalizeToken("Don’t,")).toBe("don't");
    expect(normalizeToken('"Rose."')).toBe("rose");
  });
});

describe("tokenize", () => {
  it("finds urls, hashtags, numbers and words with exact offsets", () => {
    const text = "Read example.com and #writing in 2026, twice.";
    const tokens = tokenize(text);

    expect(tokens.map((token) => [token.text, token.type])).toEqual([
      ["Read", "verb"],
      ["example.com", "url"],
      ["and", "conjunction"],
      ["#writing", "hashtag"],
      ["in", "preposition"],
      ["2026", "number"],
      ["twice", "adverb"],
    ]);

    for (const token of tokens) {
      expect(text.slice(token.start, token.end)).toBe(token.text);
    }
  });

  it("keeps contractions and hyphenated compounds whole", () => {
    const tokens = tokenize("A well-written draft isn't finished.");
    expect(tokens.map((token) => token.text)).toContain("well-written");
    expect(tokens.map((token) => token.text)).toContain("isn't");
  });
});

describe("analyze", () => {
  it("returns unique lowercase words per category in document order", () => {
    const analysis = analyze("The rose is red. The fox is red, too.");

    expect(analysis.articles).toEqual(["the"]);
    expect(analysis.nouns).toEqual(["rose", "fox"]);
    expect(analysis.adjectives).toEqual(["red"]);
    expect(analysis.verbs).toEqual(["is"]);
    expect(analysis.adverbs).toEqual(["too"]);
  });

  it("returns empty categories for empty text", () => {
    const analysis = analyze("   ");
    expect(analysis.nouns).toEqual([]);
    expect(analysis.urls).toEqual([]);
  });
});
