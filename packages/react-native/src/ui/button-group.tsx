import { Children, createContext, Fragment, useContext } from "react";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";

const SIZES = { sm: { h: 36, px: 3, variant: "small" }, md: { h: 44, px: 4, variant: "small" }, lg: { h: 50, px: 5, variant: "body" } } as const;
type Size = keyof typeof SIZES;
const SizeContext = createContext<Size>("md");

export type ButtonGroupProps = Omit<BoxProps, "size"> & { size?: Size };

/** A row of related actions in one line. Give it an `aria-label`, and mark the active item with `active`. */
export function ButtonGroup({ size = "md", children, style, ...props }: ButtonGroupProps) {
  return (
    <SizeContext.Provider value={size}>
      <Box row self="start" align="stretch" radius="control" border bg="bg" role="group" style={[{ overflow: "hidden" }, style]} {...props}>
        {Children.toArray(children).map((child, i) => (
          <Fragment key={i}>
            {i > 0 && <Box w={1} bg="line" />}
            {child}
          </Fragment>
        ))}
      </Box>
    </SizeContext.Provider>
  );
}

export function ButtonGroupItem({ active, children, ...props }: PressableProps & { active?: boolean }) {
  const { variant, ...box } = SIZES[useContext(SizeContext)];
  const colors = useColors();
  return (
    <Pressable row align="center" justify="center" gap={2} bg={active ? "muted" : undefined} pressedBg="muted" aria-selected={active} {...box} {...props}>
      {content(children, { variant, weight: "medium", iconSize: 18, truncate: true }, colors.fg)}
    </Pressable>
  );
}
