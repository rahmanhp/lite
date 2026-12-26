import { LetterText, mix, useTicks } from "@/lib/effects";
import { useColors, type ColorName } from "@/lib/theme";
import type { TextProps } from "./text";

/** The colors are text colors, so they keep their contrast in Light and Dark. */
const TONES = {
  brand: ["link", "info", "link"],
  cool: ["info", "success", "info"],
  warm: ["danger", "warning", "danger"],
  fade: ["fg", "fgMuted", "fg"],
} as const satisfies Record<string, readonly ColorName[]>;

export type GradientTextProps = Omit<TextProps, "children" | "color"> & {
  children: string;
  tone?: keyof typeof TONES;
  /** Lets the colors move there and back. For a word or two. */
  animate?: boolean;
  /** Seconds for the colors to move there and back. */
  duration?: number;
};

/** Text that goes from one Lite color to another, for one word or line in a large heading. */
export function GradientText({ children, tone = "brand", animate = false, duration = 8, ...props }: GradientTextProps) {
  const colors = useColors();
  const at = useTicks(animate, duration);
  const [from, middle, to] = TONES[tone];
  const shift = at === null ? 0 : (1 - Math.cos(at * 2 * Math.PI)) / 2;
  return (
    <LetterText
      text={children}
      colorAt={(i, count) => {
        const place = (i / Math.max(1, count - 1) + shift) * 2;
        const step = place % 2;
        return step < 1 ? mix(colors[from], colors[middle], step) : mix(colors[middle], colors[to], step - 1);
      }}
      {...props}
    />
  );
}
