import { createContext, useContext, useState, type ReactNode } from "react";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";
import { Text } from "./text";

const GAP = 16;
/** The width of one column and how many there are. */
const GridContext = createContext({ width: 0, count: 1 });

/** Cards of different widths that fit together. One column on a phone, then two, then three on a tablet. */
export function BentoGrid(props: BoxProps) {
  const [room, setRoom] = useState(0);
  const count = room >= 840 ? 3 : room >= 520 ? 2 : 1;
  return (
    <GridContext.Provider value={{ width: (room - GAP * (count - 1)) / count, count }}>
      <Box row wrap gap={GAP / 4} onLayout={(event) => setRoom(Math.floor(event.nativeEvent.layout.width))} {...props} />
    </GridContext.Provider>
  );
}

export type BentoCardProps = BoxProps & {
  title: string;
  description?: string;
  /** A Lite icon. */
  icon?: ReactNode;
  /** How many columns the card takes, when there is space for them. */
  columns?: 1 | 2 | 3;
  /** Makes the whole card a button. */
  onPress?: () => void;
};

/** One card: a picture or a small demo as its children, with the title and a line of text under it. */
export function BentoCard({ title, description, icon, columns = 1, onPress, style, children, ...props }: BentoCardProps) {
  const colors = useColors();
  const { width, count } = useContext(GridContext);
  const span = Math.min(columns, count);
  const look = { radius: "card", border: true, bg: "bg", style: [{ minHeight: 224, overflow: "hidden", width: width > 0 ? width * span + GAP * (span - 1) : "100%" }, style] } as const;
  const inside = (
    <>
      {children && (
        <Box flex align="center" justify="center" style={{ overflow: "hidden", minHeight: 120 }}>
          {children}
        </Box>
      )}
      <Box gap={1} p={5} style={!children && { marginTop: "auto" }}>
        {icon && <Box mb={2}>{content(icon, { iconSize: 24 }, colors.link)}</Box>}
        <Text variant="h6">{title}</Text>
        {description && (
          <Text variant="small" color="fgMuted">
            {description}
          </Text>
        )}
      </Box>
    </>
  );
  return onPress ? (
    <Pressable pressedBg="muted" onPress={onPress} {...look} {...props}>
      {inside}
    </Pressable>
  ) : (
    <Box {...look} {...props}>
      {inside}
    </Box>
  );
}
