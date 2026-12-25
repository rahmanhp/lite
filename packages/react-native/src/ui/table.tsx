import { Children, createContext, isValidElement, useContext, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Text, type TextProps } from "./text";

const HeadContext = createContext(false);

export type TableProps = BoxProps & {
  /** The width the columns need. On a narrower screen the table scrolls sideways. */
  minWidth?: number;
};

/** Rows and columns. Every cell shares the width; give a cell and its head the same `w` or `flex` for another width. */
export function Table({ minWidth, style, children, ...props }: TableProps) {
  const captions: ReactNode[] = [];
  const rows = Children.toArray(children).filter((child) => !(isValidElement(child) && child.type === TableCaption && captions.push(child)));
  const table = <Box role="table" style={{ minWidth: minWidth ?? "100%", flexGrow: 1 }}>{rows}</Box>;
  return (
    <Box>
      <Box radius="card" border style={[{ overflow: "hidden" }, style]} {...props}>
        {minWidth ? (
          <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
            {table}
          </ScrollView>
        ) : (
          table
        )}
      </Box>
      {captions}
    </Box>
  );
}

export const TableHeader = (props: BoxProps) => (
  <HeadContext.Provider value={true}>
    <Box role="rowgroup" bg="surface" {...props} />
  </HeadContext.Provider>
);

/** Draws a line between its rows. */
export function TableBody({ children, ...props }: BoxProps) {
  return (
    <Box role="rowgroup" {...props}>
      {Children.toArray(children).map((row, i) => [i > 0 && <Box key={`line${i}`} h={1} bg="line" />, row])}
    </Box>
  );
}

export function TableFooter({ style, ...props }: BoxProps) {
  return <Box role="rowgroup" bg="surface" style={[{ borderTopWidth: 1, borderColor: useColors().line }, style]} {...props} />;
}

export function TableRow({ selected, style, ...props }: BoxProps & { selected?: boolean }) {
  const colors = useColors();
  const head = useContext(HeadContext);
  return <Box row align="center" role="row" aria-selected={selected} bg={selected ? "muted" : undefined} style={[head && { borderBottomWidth: 1, borderColor: colors.line }, style]} {...props} />;
}

type CellProps = BoxProps & {
  /** `end` for numbers. */
  textAlign?: "start" | "center" | "end";
  /** Lines before the text ends in "…". */
  lines?: number;
};
const JUSTIFY = { start: "left", center: "center", end: "right" } as const;

function Cell({ textAlign = "start", lines = 2, head, children, flex, w, ...props }: CellProps & { head?: boolean }) {
  const colors = useColors();
  return (
    <Box row align="center" justify={textAlign} px={4} py={2} w={w} flex={flex ?? (w === undefined ? true : undefined)} style={{ minHeight: head ? 40 : 48 }} role={head ? "columnheader" : "cell"} {...props}>
      {content(
        children,
        head ? { variant: "caption", weight: "medium", numberOfLines: 1, align: JUSTIFY[textAlign] } : { variant: "small", numberOfLines: lines, align: JUSTIFY[textAlign], tabular: textAlign === "end" },
        head ? colors.fgMuted : colors.fg,
      )}
    </Box>
  );
}

export const TableHead = (props: CellProps) => <Cell head {...props} />;
export const TableCell = (props: CellProps) => <Cell {...props} />;
export const TableCaption = (props: TextProps) => <Text variant="caption" color="fgMuted" align="center" style={{ paddingVertical: 12 }} {...props} />;
