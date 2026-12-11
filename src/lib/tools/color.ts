import primitives from "../../../tokens/primitives.json";
import semantic from "../../../tokens/semantic.json";

/** An sRGB color with channels from 0 to 1. */
export type Rgb = { r: number; g: number; b: number };
type Oklch = { l: number; c: number; h: number };

/** Reads `#rgb`, `#rrggbb` or the same without `#`; anything else is null. */
export function parseHex(input: string): Rgb | null {
  const m = input.trim().replace(/^#/, "").toLowerCase();
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(m)) return null;
  const full = m.length === 3 ? [...m].map((c) => c + c).join("") : m;
  return { r: parseInt(full.slice(0, 2), 16) / 255, g: parseInt(full.slice(2, 4), 16) / 255, b: parseInt(full.slice(4, 6), 16) / 255 };
}

export function toHex({ r, g, b }: Rgb): string {
  const ch = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(r)}${ch(g)}${ch(b)}`.toUpperCase();
}

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** WCAG 2.1 relative luminance. */
export function luminance({ r, g, b }: Rgb): number {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2.1 contrast ratio, from 1 to 21. */
export function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The ratio as WCAG shows it, floored to one decimal so a rounded 4.5 never passes by accident. */
export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 10) / 10).toFixed(1);
}

export type Level = "AAA" | "AA" | "AA Large" | "Fail";

/** The best WCAG level a text pair reaches. */
export function level(ratio: number): Level {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Fail";
}

function toOklch({ r, g, b }: Rgb): Oklch {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}

function fromOklch({ l: L, c, h }: Oklch): { rgb: Rgb; inGamut: boolean } {
  const A = c * Math.cos((h * Math.PI) / 180);
  const B = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const inGamut = lin.every((v) => v >= -0.0001 && v <= 1.0001);
  const [r, g, b] = lin.map((v) => gamma(Math.min(1, Math.max(0, v))));
  return { rgb: { r, g, b }, inGamut };
}

/** Lowers chroma until the color fits sRGB, so hue and lightness stay as asked. */
function clip(color: Oklch): Rgb {
  let c = color.c;
  for (let i = 0; i < 40; i++) {
    const { rgb, inGamut } = fromOklch({ ...color, c });
    if (inGamut) return rgb;
    c *= 0.94;
  }
  return fromOklch({ ...color, c: 0 }).rgb;
}

export const SCALES = {
  "11": ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"],
  "9": ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
} as const;
export type ScaleSize = keyof typeof SCALES;

/** Lightness of each step relative to 600 (0 = step 600, 1 = near white, -1 = near black), and its share of chroma. */
const CURVE: Record<string, { at: number; chroma: number }> = {
  "50": { at: 0.95, chroma: 0.12 },
  "100": { at: 0.86, chroma: 0.25 },
  "200": { at: 0.7, chroma: 0.45 },
  "300": { at: 0.5, chroma: 0.7 },
  "400": { at: 0.3, chroma: 0.9 },
  "500": { at: 0.13, chroma: 1 },
  "600": { at: 0, chroma: 1 },
  "700": { at: -0.22, chroma: 0.92 },
  "800": { at: -0.42, chroma: 0.8 },
  "900": { at: -0.64, chroma: 0.66 },
  "950": { at: -0.82, chroma: 0.5 },
};
const LIGHTEST = 0.985;
const DARKEST = 0.18;

/** An even scale in OKLCH where the base color is step 600; lighter and darker steps keep its hue. */
export function generateScale(base: Rgb, size: ScaleSize): { step: string; hex: string; rgb: Rgb }[] {
  const b = toOklch(base);
  return SCALES[size].map((step) => {
    const { at, chroma } = CURVE[step];
    const l = at >= 0 ? b.l + (LIGHTEST - b.l) * at : b.l + (b.l - DARKEST) * at;
    const rgb = step === "600" ? base : clip({ l, c: b.c * chroma, h: b.h });
    return { step, hex: toHex(rgb), rgb };
  });
}

/** Every Lite primitive color, such as `{ name: "blue-600", hex: "#1955FF" }`. */
export const LITE_COLORS: { name: string; hex: string; rgb: Rgb }[] = Object.entries(primitives.color).flatMap(([family, steps]) =>
  typeof steps === "object" && steps && !("$value" in steps)
    ? Object.entries(steps as Record<string, { $value: string }>).map(([step, t]) => {
        const rgb = parseHex(t.$value) as Rgb;
        return { name: `${family}-${step}`, hex: toHex(rgb), rgb };
      })
    : [],
);

/** The Lite color closest to `color` (in OKLab) that reaches `min` contrast on `background`, or null. */
export function nearestPassing(color: Rgb, background: Rgb, min: number) {
  const o = toOklch(color);
  const dist = (c: Rgb) => {
    const p = toOklch(c);
    const [a1, b1] = [o.c * Math.cos((o.h * Math.PI) / 180), o.c * Math.sin((o.h * Math.PI) / 180)];
    const [a2, b2] = [p.c * Math.cos((p.h * Math.PI) / 180), p.c * Math.sin((p.h * Math.PI) / 180)];
    return Math.hypot(o.l - p.l, a1 - a2, b1 - b2);
  };
  return LITE_COLORS.filter((c) => contrast(c.rgb, background) >= min).sort((x, y) => dist(x.rgb) - dist(y.rgb))[0] ?? null;
}

/** A lighter or darker version of a color (OKLCH lightness + `delta`), for hover states. */
export function shift(color: Rgb, delta: number): Rgb {
  const o = toOklch(color);
  return clip({ ...o, l: Math.min(1, Math.max(0, o.l + delta)) });
}

export type Mode = "light" | "dark";

const primitiveHex = (ref: string) => {
  const path = ref.replace(/^\{|\}$/g, "").split(".").slice(1);
  let node: unknown = primitives.color;
  for (const key of path) node = (node as Record<string, unknown>)[key];
  return (node as { $value: string }).$value;
};

/** Lite's semantic colors in one mode, as `{ bg: "#ffffff", "fg-muted": "#525252", … }`. */
export function semanticColors(mode: Mode): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, t] of Object.entries(semantic.color)) {
    const ref = (t as { $extensions: { "liteds.modes": Record<Mode, string> } }).$extensions["liteds.modes"][mode];
    out[name] = ref.startsWith("{") ? primitiveHex(ref) : ref;
  }
  return out;
}
