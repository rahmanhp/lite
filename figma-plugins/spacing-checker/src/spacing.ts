import dimension from "../../../tokens/dimension.json";

/** The Lite space scale in px, from `tokens/dimension.json` (0 left out). */
export const SCALE = Object.values(dimension.space as Record<string, { $value: string }>)
  .map((t) => parseFloat(t.$value))
  .filter((v) => v > 0)
  .sort((a, b) => a - b);

/** The closest scale step; a tie goes to the larger step, so content keeps its room. 0 stays 0. */
export function nearest(value: number, scale = SCALE) {
  if (value <= 0) return 0;
  let best = scale[0];
  for (const step of scale) if (Math.abs(step - value) <= Math.abs(best - value)) best = step;
  return best;
}

export const onScale = (value: number, scale = SCALE) => value === 0 || scale.includes(value);

export const PROPS = ["itemSpacing", "counterAxisSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"] as const;
export type Prop = (typeof PROPS)[number];
export const LABEL: Record<Prop, string> = {
  itemSpacing: "Gap",
  counterAxisSpacing: "Row gap",
  paddingTop: "Padding top",
  paddingRight: "Padding right",
  paddingBottom: "Padding bottom",
  paddingLeft: "Padding left",
};
