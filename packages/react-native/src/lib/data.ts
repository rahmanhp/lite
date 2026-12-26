import { primitives } from "@liteds/tokens-react-native";
import type { Color } from "./theme";

export type DataTone = "neutral" | "blue" | "green" | "amber" | "red" | "cyan";

/** A quiet background with its text color, and a strong color for dots and lines. */
export const TONES: Record<DataTone, { bg: Color; fg: Color; solid: Color }> = {
  neutral: { bg: "muted", fg: "fg", solid: "fgMuted" },
  blue: { bg: "primarySubtle", fg: "link", solid: "link" },
  green: { bg: "successSubtle", fg: "success", solid: "success" },
  amber: { bg: "warningSubtle", fg: "warning", solid: "warning" },
  red: { bg: "dangerSubtle", fg: "danger", solid: "danger" },
  cyan: { bg: "infoSubtle", fg: "info", solid: "info" },
};

/** Colors that tell people apart. The same in Light and Dark, and dark enough for white text. */
export const PERSON_COLORS = {
  blue: primitives.blue600,
  green: primitives.green700,
  amber: primitives.amber700,
  red: primitives.red600,
  cyan: primitives.cyan700,
  neutral: primitives.neutral600,
} as const;
export type PersonColor = keyof typeof PERSON_COLORS;
const NAMES = Object.keys(PERSON_COLORS) as PersonColor[];
/** People without a color get one by their place. */
export const personColor = (color: PersonColor | undefined, index: number) => PERSON_COLORS[color ?? NAMES[index % NAMES.length]!];

/** "2026-12-25" as midnight here (`new Date` would read it as UTC), "2026-12-25T09:30" as that time here. */
export function parseLocal(text: string) {
  const [year, month, day, hour = 0, minute = 0] = text.split(/[-T:]/).map(Number);
  return new Date(year!, month! - 1, day, hour, minute);
}
/** Whole days from one date to another; the clock change in spring and autumn does not matter. */
export const daysBetween = (from: Date, to: Date) => Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86_400_000);

/** Puts items with the same day next to each other under one heading. */
export function byDay<T extends { day?: string }>(items: readonly T[]) {
  const groups: { day?: string; items: T[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.day === item.day) last.items.push(item);
    else groups.push({ day: item.day, items: [item] });
  }
  return groups;
}
