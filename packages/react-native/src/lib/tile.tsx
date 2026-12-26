import type { ReactNode } from "react";
import { Box, type BoxProps } from "@/components/ui/box";
import { content } from "./content";
import { colorOf, useColors, type Color } from "./theme";

/** A small colored square (or circle) with an icon or a few letters. */
export function Tile({ size = 32, iconSize = size / 2, color = "fgMuted", bg = "muted", radius = "md", children, style, ...props }: Omit<BoxProps, "size"> & { size?: number; iconSize?: number; color?: Color; children?: ReactNode }) {
  return (
    <Box align="center" justify="center" size={size} shrink={false} radius={radius} bg={bg} aria-hidden style={[{ overflow: "hidden" }, style]} {...props}>
      {content(children, { iconSize, variant: size < 28 ? "captionSm" : "caption", weight: "medium", allowFontScaling: false }, colorOf(useColors(), color))}
    </Box>
  );
}
