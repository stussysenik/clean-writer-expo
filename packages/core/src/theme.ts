/**
 * The Clean Writer palette.
 *
 * Two active themes, exactly as the web app ships them: Syntax (default) and
 * Paper. Paper's word-class inks are derived with the same OKLCH generator the
 * web app uses, so a sentence reads identically on both platforms.
 */

import { contrastRatio, hexToOklch, isDarkBackground, oklchToHex } from "./color";

export const SYNTAX_KEYS = [
  "noun",
  "pronoun",
  "verb",
  "adjective",
  "adverb",
  "preposition",
  "conjunction",
  "article",
  "interjection",
  "url",
  "number",
  "hashtag",
] as const;

export type SyntaxColorKey = (typeof SYNTAX_KEYS)[number];

export type HighlightPalette = Record<SyntaxColorKey, string>;

export type RisoTheme = {
  id: string;
  name: string;
  text: string;
  background: string;
  accent: string;
  cursor: string;
  strikethrough: string;
  /** RGBA string for the text selection highlight. */
  selection: string;
  /** Falls back to accent when omitted. */
  bookmark?: string;
  highlight: HighlightPalette;
  rhymeColors: string[];
};

const PANTONE_HIGHLIGHT_BASE: HighlightPalette = {
  noun: "#D85B73",
  verb: "#009B77",
  adjective: "#8A8F00",
  adverb: "#B86E00",
  pronoun: "#7463D2",
  preposition: "#0097A9",
  conjunction: "#5B9F3A",
  article: "#9B6C74",
  interjection: "#B64D8A",
  url: "#2F70D1",
  number: "#8F5DC4",
  hashtag: "#4A7AC8",
};

const PANTONE_RHYME_BASE = [
  "#D85B73",
  "#F3DD3E",
  "#34C6E3",
  "#B08D3B",
  "#4C7BE8",
  "#2EEA2B",
  "#E3952E",
  "#64BCEC",
] as const;

function adjustForContrast(
  hex: string,
  backgroundHex: string,
  darkBg: boolean,
  minRatio = 3,
): string {
  const oklch = hexToOklch(hex);
  let attempts = 0;

  while (contrastRatio(oklchToHex(oklch.l, oklch.c, oklch.h), backgroundHex) < minRatio) {
    if (attempts >= 30) break;
    oklch.l = Math.max(0, Math.min(1, darkBg ? oklch.l + 0.02 : oklch.l - 0.02));
    attempts += 1;
  }

  return oklchToHex(oklch.l, oklch.c, oklch.h);
}

/**
 * Derive a complete set of word-class inks from a background.
 * Kept pure and deterministic; the Paper theme calls it once at module load.
 */
export function generateThemeHighlights(backgroundHex: string): HighlightPalette {
  const darkBg = isDarkBackground(backgroundHex);
  const result = {} as HighlightPalette;

  for (const key of SYNTAX_KEYS) {
    const ink = hexToOklch(PANTONE_HIGHLIGHT_BASE[key]);
    const tuned = oklchToHex(
      darkBg ? Math.max(ink.l, 0.72) : Math.min(ink.l, 0.62),
      darkBg ? Math.max(ink.c, 0.12) : ink.c,
      ink.h,
    );
    result[key] = adjustForContrast(tuned, backgroundHex, darkBg, 3.2);
  }

  return result;
}

export function generateThemeRhymeColors(backgroundHex: string): string[] {
  const darkBg = isDarkBackground(backgroundHex);

  return PANTONE_RHYME_BASE.map((base) => {
    const ink = hexToOklch(base);
    const tuned = oklchToHex(
      darkBg ? Math.max(ink.l, 0.72) : Math.min(ink.l, 0.66),
      darkBg ? Math.max(ink.c, 0.12) : ink.c,
      ink.h,
    );
    return adjustForContrast(tuned, backgroundHex, darkBg, 3.2);
  });
}

function buildTheme(base: Omit<RisoTheme, "highlight" | "rhymeColors">): RisoTheme {
  return {
    ...base,
    highlight: generateThemeHighlights(base.background),
    rhymeColors: generateThemeRhymeColors(base.background),
  };
}

/** Shown in the theme strip, in order. */
export const THEMES: RisoTheme[] = [
  {
    id: "syntax",
    name: "Syntax",
    text: "#1A1A1A",
    background: "#FDFDFD",
    accent: "#004E94",
    cursor: "#004E94",
    strikethrough: "#E6007A",
    selection: "rgba(0,78,148,0.15)",
    highlight: {
      noun: "#140A1A",
      pronoun: "#FF00FF",
      verb: "#3EAD00",
      adjective: "#FF6600",
      adverb: "#1414FF",
      preposition: "#E6D300",
      conjunction: "#004E94",
      article: "#22B14C",
      interjection: "#FF6EFF",
      url: "#5C0000",
      number: "#E6007A",
      hashtag: "#00E1D9",
    },
    rhymeColors: [
      "#E53030",
      "#238BE6",
      "#40A040",
      "#FD8A05",
      "#8B22A0",
      "#00A3C4",
      "#D61A5C",
      "#FCD116",
    ],
  },
  buildTheme({
    id: "paper",
    name: "Paper",
    text: "#1A1A1A",
    background: "#FFFFFF",
    accent: "#2563EB",
    cursor: "#2563EB",
    strikethrough: "#DC2626",
    selection: "rgba(37,99,235,0.2)",
  }),
];

export const DEFAULT_THEME_ID = "syntax";

export function getTheme(id: string | null | undefined): RisoTheme {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]!;
}

export function themeBookmark(theme: RisoTheme): string {
  return theme.bookmark ?? theme.accent;
}

/** 4.5:1 body-text contrast is the floor; fall back to the accent if a preset drifts. */
export function inkFor(theme: RisoTheme): string {
  return contrastRatio(theme.text, theme.background) >= 4.5 ? theme.text : theme.accent;
}
