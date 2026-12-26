import { LetterText, mix, useTicks } from "@/lib/effects";
import { useColors } from "@/lib/theme";
import type { TextProps } from "./text";

export type TextShimmerProps = Omit<TextProps, "children" | "color"> & {
  children: string;
  /** Seconds for one pass of the light. */
  duration?: number;
};

/** Letters on each side of the light that get some of it. */
const REACH = 5;

/** Text with a band of light that passes over it, for something that is being worked on. */
export function TextShimmer({ children, duration = 2.4, ...props }: TextShimmerProps) {
  const colors = useColors();
  const at = useTicks(true, duration);
  return (
    <LetterText
      text={children}
      colorAt={(i, count) => {
        if (at === null) return colors.fgMuted;
        const light = at * (count + 2 * REACH) - REACH;
        // The quiet letters keep enough contrast to be read.
        return mix(colors.fgMuted, colors.fg, Math.max(0, 1 - Math.abs(i - light) / REACH));
      }}
      {...props}
    />
  );
}
