import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react-native";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button, type ButtonProps } from "./button";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

/** Moves between pages of a list. In most apps a list that loads more as people scroll is better. */
export const Pagination = (props: BoxProps) => <Box role="navigation" {...props} />;
export const PaginationContent = (props: BoxProps) => <Box row wrap align="center" gap={1} {...props} />;
export const PaginationItem = (props: BoxProps) => <Box {...props} />;

export function PaginationLink({ isActive, children, ...props }: PressableProps & { isActive?: boolean }) {
  const colors = useColors();
  return (
    <Pressable align="center" justify="center" size={40} radius="md" border={isActive ? "line" : "transparent"} pressedBg="muted" role="link" aria-selected={isActive} {...props}>
      {content(children, { variant: "small", weight: "semibold", tabular: true }, isActive ? colors.fg : colors.fgMuted)}
    </Pressable>
  );
}

export const PaginationPrevious = ({ children, ...props }: ButtonProps) => (
  <Button variant="ghost" size="sm" px={2.5} gap={1} {...props}>
    <ChevronLeftStrokeIcon />
    {children}
  </Button>
);
export const PaginationNext = ({ children, ...props }: ButtonProps) => (
  <Button variant="ghost" size="sm" px={2.5} gap={1} {...props}>
    {children}
    <ChevronRightStrokeIcon />
  </Button>
);
export const PaginationEllipsis = (props: BoxProps) => (
  <Box align="center" justify="center" size={40} aria-hidden {...props}>
    <Text variant="small" weight="semibold" color="fgMuted">
      …
    </Text>
  </Box>
);
