/**
 * OKLCH color utilities — perceptually uniform color space.
 * Pure math: sRGB ↔ linear RGB ↔ OKLab ↔ OKLCH.
 *
 * Ported from clean-writer `utils/oklch.ts` so the Syntax and Paper themes
 * derive the same highlight palettes on native and web.
 */

export type Oklch = {
  /** Lightness, 0–1 */
  l: number;
  /** Chroma, 0–0.4+ */
  c: number;
  /** Hue, 0–360 */
  h: number;
};

function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(channel: number): number {
  return channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
}

function linearRgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const l_ = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m_ = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s_ = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l = Math.cbrt(l_);
  const m = Math.cbrt(m_);
  const s = Math.cbrt(s_);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinearRgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16) / 255,
    Number.parseInt(clean.slice(2, 4), 16) / 255,
    Number.parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = parseHex(hex);
  const [L, a, bLab] = linearRgbToOklab(srgbToLinear(r), srgbToLinear(g), srgbToLinear(b));
  const c = Math.sqrt(a * a + bLab * bLab);
  let h = (Math.atan2(bLab, a) * 180) / Math.PI;
  if (h < 0) h += 360;

  return { l: L, c, h };
}

export function oklchToHex(l: number, c: number, h: number): string {
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);
  const [rawR, rawG, rawB] = oklabToLinearRgb(l, a, b);

  const toHex = (value: number) =>
    Math.round(linearToSrgb(Math.max(0, Math.min(1, value))) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(rawR)}${toHex(rawG)}${toHex(rawB)}`;
}

/** WCAG relative luminance, 0–1. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  const channels = [r, g, b].map(srgbToLinear);
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

/** WCAG 2.1 contrast ratio between two hex colors. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isDarkBackground(hex: string): boolean {
  return relativeLuminance(hex) < 0.4;
}

/** Shortest-path hue interpolation in OKLCH. */
export function oklchInterpolate(from: string, to: string, t: number): string {
  const c1 = hexToOklch(from);
  const c2 = hexToOklch(to);

  let dh = c2.h - c1.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;

  return oklchToHex(
    c1.l + (c2.l - c1.l) * t,
    c1.c + (c2.c - c1.c) * t,
    (((c1.h + dh * t) % 360) + 360) % 360,
  );
}
