export type WritingStats = {
  words: number;
  characters: number;
  lines: number;
};

function createFallbackWordPattern(): RegExp {
  try {
    // biome-ignore lint/complexity/useRegexLiterals: the constructor lets older Hermes fall back instead of failing at parse time.
    return new RegExp("[\\p{L}\\p{N}]+(?:['’-][\\p{L}\\p{N}]+)*", "gu");
  } catch {
    return /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;
  }
}

const FALLBACK_WORD_PATTERN = createFallbackWordPattern();

export function countWords(text: string): number {
  if (text.trim().length === 0) {
    return 0;
  }

  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
    let words = 0;

    for (const segment of segmenter.segment(text)) {
      if (segment.isWordLike) {
        words += 1;
      }
    }

    return words;
  }

  return text.match(FALLBACK_WORD_PATTERN)?.length ?? 0;
}

export function countCharacters(text: string): number {
  if (text.length === 0) {
    return 0;
  }

  // Grapheme clusters keep emoji and combined marks at one character.
  if (typeof Intl.Segmenter === "function") {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text))
      .length;
  }

  return Array.from(text).length;
}

export function countLines(text: string): number {
  return text.length === 0 ? 0 : text.split("\n").length;
}

export function summarize(text: string): WritingStats {
  return {
    words: countWords(text),
    characters: countCharacters(text),
    lines: countLines(text),
  };
}
