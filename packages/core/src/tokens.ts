/**
 * Design tokens — Czech warm functionalism, ported for a touch surface.
 *
 * The web app's numbers are kept where they still make sense; the only
 * adjustments are the ones a phone needs (tighter chrome, safe gutters,
 * a keyboard-aware bottom reserve). Everything is plain data so the app and
 * tests share one source of truth.
 */

/** WCAG 2.5.5 touch target, in points. */
export const TOUCH = {
  minTarget: 44,
  minSpacing: 8,
} as const;

/** Golden-ratio spacing scale (φ = 1.618, base 8). */
export const SPACE = {
  xs: 8,
  sm: 13,
  md: 21,
  lg: 34,
  xl: 55,
  xxl: 89,
} as const;

/** Modular type scale, 1.25 (Major Third). */
export const TYPE = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 48,
} as const;

export const LINE_HEIGHT = {
  tight: 1.25,
  normal: 1.625,
  relaxed: 1.75,
} as const;

export const MOTION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

/** Canonical opacity ramp for tinted fills; never improvise a hex alpha. */
export const ALPHA = {
  ghost: 0.05,
  hairline: 0.1,
  border: 0.2,
  hoverFill: 0.1,
  activeFill: 0.15,
  activeBorder: 0.4,
} as const;

/** Perceptual ladder for how present a piece of text is. */
export const EMPHASIS = {
  active: 1,
  primary: 0.8,
  secondary: 0.6,
  tertiary: 0.4,
  meta: 0.35,
  faint: 0.3,
} as const;

/**
 * The left rail's tab geometry. The web rail is 20×38 with a V-notch; a touch
 * surface can't rely on a 20px hit area, so the visual stays and the hit area
 * is padded to the touch minimum.
 */
export const RAIL = {
  width: 20,
  tabHeight: 38,
  bookmarkHeight: 58,
  gap: 6,
  hitSlop: 12,
  /** Symmetric page gutter that clears the rail (matches RIBBON_SAFE_GUTTER). */
  safeGutter: SPACE.lg,
} as const;

/** Editor measure, in points. */
export const MEASURE = {
  phone: 720,
  tablet: 640,
  reading: 62,
} as const;

/** Mobile typography: web clamp(18px, 10px + 1.1vw, 24px) resolved for phones. */
export const PAGE_FONT_SIZE = 18;
export const PAGE_FONT_SIZE_MAX = 24;
export const PAGE_LINE_HEIGHT = 1.6;

/** Bottom clearance so the last line clears the floating toolbar. */
export const EDITOR_BOTTOM_RESERVE = 132;

export type FontId =
  | "courier-prime"
  | "space-mono"
  | "system-sans"
  | "system-serif"
  | "handwriting";

export type FontOption = {
  id: FontId;
  name: string;
  category: "Mono" | "Sans-serif" | "Serif" | "Handwriting";
};

/**
 * Editor typefaces. The web app offers 17 webfonts; Expo Go can bundle a
 * handful without a development build, so the port keeps one voice per
 * category and preserves the default (Courier Prime).
 */
export const FONT_OPTIONS: FontOption[] = [
  { id: "courier-prime", name: "Courier Prime", category: "Mono" },
  { id: "space-mono", name: "Space Mono", category: "Mono" },
  { id: "system-sans", name: "System Sans", category: "Sans-serif" },
  { id: "system-serif", name: "System Serif", category: "Serif" },
  { id: "handwriting", name: "Handwriting", category: "Handwriting" },
];

export const DEFAULT_FONT_ID: FontId = "courier-prime";

/** UI chrome always speaks Space Mono, the same as the web app. */
export const UI_FONT_FAMILY = "SpaceMono";

/** Wrap a theme color in an alpha step, producing #RRGGBBAA. */
export function withAlpha(hex: string, alpha: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const byte = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${byte}`;
}

/** Clamp the user's type-size offset to the web app's −8…+8 range. */
export function clampFontOffset(offset: number): number {
  return Math.max(-8, Math.min(8, Math.round(offset)));
}

/** Page type size for a given offset, in points. */
export function pageFontSize(offset: number): number {
  return PAGE_FONT_SIZE + clampFontOffset(offset);
}
