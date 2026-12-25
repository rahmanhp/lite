import { Box, type BoxProps } from "./box";

/** Keeps media at a ratio such as 16 / 9, 4 / 3 or 1. */
export const AspectRatio = ({ ratio = 1, style, ...props }: BoxProps & { ratio?: number }) => (
  <Box style={[{ width: "100%", aspectRatio: ratio, overflow: "hidden" }, style]} {...props} />
);
