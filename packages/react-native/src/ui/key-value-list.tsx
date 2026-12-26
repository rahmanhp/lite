import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { CopyButton } from "./code-block";
import { Text } from "./text";

const LABELS = { copy: "Copy {name}", copied: "Copied", empty: "Not set" };

export type KeyValueItem = {
  /** The name of the fact. */
  label: string;
  /** The fact. Leave it out when it is not known: the row says so. */
  value?: ReactNode;
  icon?: ReactNode;
  /** Adds a button that copies this text. */
  copy?: string;
};
export type KeyValueListProps = Omit<BoxProps, "children"> & {
  items: readonly KeyValueItem[];
  /** `rows` has the name left and the value right, `stacked` has the value under the name, `grid` sets those in two columns. */
  layout?: "rows" | "stacked" | "grid";
  labels?: Partial<typeof LABELS>;
};

/** The facts about one thing, such as an order or a server: each name with its value. */
export function KeyValueList({ items, layout = "rows", labels, ...props }: KeyValueListProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const rows = layout === "rows";
  return (
    <Box row={layout === "grid"} wrap={layout === "grid"} gapY={rows ? 0 : 4} {...props}>
      {items.map((item, i) => {
        const empty = item.value === undefined || item.value === null || item.value === "";
        return (
          <Box
            key={item.label}
            row={rows}
            align={rows ? "center" : undefined}
            gap={rows ? 4 : 0.5}
            py={rows ? 2 : 0}
            pr={layout === "grid" ? 3 : 0}
            style={[rows && { minHeight: 44 }, rows && i > 0 && { borderTopWidth: 1, borderColor: colors.line }, layout === "grid" && { width: "50%" }]}
          >
            <Box row align="center" gap={2} style={rows && { maxWidth: "50%" }}>
              {content(item.icon, { iconSize: 18 }, colors.fgMuted)}
              <Text variant="small" color="fgMuted">
                {item.label}
              </Text>
            </Box>
            <Box row align="center" justify={rows ? "end" : "start"} gap={1} flex={rows || undefined}>
              <Box style={{ flexShrink: 1 }}>{content(empty ? l.empty : item.value, { variant: "small", weight: empty ? "regular" : "medium", align: rows ? "right" : "left", selectable: true }, empty ? colors.fgMuted : colors.fg)}</Box>
              {item.copy !== undefined && (
                <Box my={-2} mr={rows ? -2 : 0}>
                  <CopyButton text={item.copy} label={fill(l.copy, { name: item.label })} copiedLabel={l.copied} />
                </Box>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
