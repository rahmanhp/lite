import { contrast, formatRatio, type Rgb } from "@/lib/tools/color";

/** WCAG large text: 24px and up, or 18.66px (14pt) and up when bold. */
export const isLarge = (size: number, weight: number) => size >= 24 || (size >= 18.66 && weight >= 700);

/** Paints `top` with `alpha` over an opaque `bottom`. */
export const over = (top: Rgb, alpha: number, bottom: Rgb): Rgb => ({
  r: top.r * alpha + bottom.r * (1 - alpha),
  g: top.g * alpha + bottom.g * (1 - alpha),
  b: top.b * alpha + bottom.b * (1 - alpha),
});

export type TextCheck = { ratio: number; large: boolean; min: number; pass: boolean; label: string };

/** One text color on its background: the ratio, the minimum it needs and whether it passes AA. */
export function checkText(text: Rgb, alpha: number, background: Rgb, size: number, weight: number): TextCheck {
  const ratio = contrast(over(text, alpha, background), background);
  const large = isLarge(size, weight);
  const min = large ? 3 : 4.5;
  const pass = Number(formatRatio(ratio)) >= min;
  return { ratio, large, min, pass, label: pass ? (ratio >= (large ? 4.5 : 7) ? "AAA" : "AA") : "Fails" };
}
