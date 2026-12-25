import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type SeparatorProps = BoxProps & { orientation?: "horizontal" | "vertical" };

/** A thin line between things. Only for the eye: screen readers skip it. */
export function Separator({ orientation = "horizontal", ...props }: SeparatorProps) {
  const side = orientation === "horizontal" ? { h: 1 } : { w: 1 };
  return <Box aria-hidden bg="line" self="stretch" shrink={false} {...side} {...props} />;
}

/** Text such as "or" between two lines. */
export function SeparatorLabel({ children, ...props }: BoxProps & { children: ReactNode }) {
  const colors = useColors();
  return (
    <Box row align="center" gap={3} {...props}>
      <Box flex h={1} bg="line" />
      {content(children, { variant: "caption" }, colors.fgMuted)}
      <Box flex h={1} bg="line" />
    </Box>
  );
}
