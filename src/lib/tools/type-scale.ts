export const RATIOS = { "1.2": "Minor third", "1.25": "Major third", "1.333": "Perfect fourth", "1.618": "Golden ratio" } as const;
export type Ratio = keyof typeof RATIOS;

export const STEPS = ["xl", "lg", "md", "sm", "base"] as const;

export type TypeStep = { name: (typeof STEPS)[number]; size: number; lineHeight: number; tracking: string };

/**
 * A modular scale from a base size: each step is the one below times the ratio, rounded to whole pixels, with line
 * heights on the 4px grid (1.5 for text, 1.2 from 24px) and tighter letter spacing as the size grows.
 */
export function typeScale(base: number, ratio: Ratio): TypeStep[] {
  return STEPS.map((name, i) => {
    const size = Math.round(base * Number(ratio) ** (STEPS.length - 1 - i));
    const lineHeight = Math.ceil((size * (size >= 24 ? 1.2 : 1.5)) / 4) * 4;
    const tracking = size >= 32 ? "-0.02em" : size >= 24 ? "-0.01em" : "0em";
    return { name, size, lineHeight, tracking };
  });
}

/** The scale as Tailwind CSS v4 `@theme` variables (`--text-xl`, `--text-xl--line-height`, …). */
export function typeScaleCss(steps: TypeStep[]): string {
  const lines = steps.flatMap((s) => [
    `  --text-${s.name}: ${s.size / 16}rem;`,
    `  --text-${s.name}--line-height: ${s.lineHeight / 16}rem;`,
    `  --text-${s.name}--letter-spacing: ${s.tracking};`,
  ]);
  return `@theme {\n${lines.join("\n")}\n}`;
}
