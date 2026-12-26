import { CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { ScrollView } from "react-native";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Badge } from "./badge";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Text } from "./text";

const LABELS = { feature: "Feature", yes: "Included", no: "Not included" };

export type ComparisonColumn = {
  id: string;
  name: string;
  /** Under the name, such as a price. */
  detail?: ReactNode;
  /** A word that sets this one apart, such as "Popular". The column gets a quiet color. */
  badge?: string;
  /** A button under the detail. */
  action?: ReactNode;
};
export type ComparisonRow = {
  label: string;
  detail?: string;
  /** By column id: `true` is a check, `false` a dash, or the text or element to show. */
  values: Readonly<Record<string, ReactNode>>;
};
export type ComparisonTableProps = Omit<BoxProps, "children"> & {
  /** What is compared, read by screen readers. */
  caption: string;
  columns: readonly ComparisonColumn[];
  groups: readonly { title?: string; rows: readonly ComparisonRow[] }[];
  labels?: Partial<typeof LABELS>;
};
/** The least width of a column, in dp. More columns than fit scroll sideways. */
const COLUMN = 108;

/** Plans or products next to each other, one feature per row. The name of a feature has its own line, so three columns fit on a phone. */
export function ComparisonTable({ caption, columns, groups, labels, ...props }: ComparisonTableProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const cell = (column: ComparisonColumn) => ({ flex: true as const, px: 2, bg: column.badge ? ("primarySubtle" as const) : undefined, style: { minWidth: COLUMN } });
  const words = (value: ReactNode) => (value === true ? l.yes : value === false || value === undefined ? l.no : typeof value === "string" || typeof value === "number" ? String(value) : "");
  return (
    <Box radius="card" border style={{ overflow: "hidden" }} role="table" aria-label={caption} {...props}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <Box flex style={{ minWidth: columns.length * COLUMN }}>
          <Box row role="row">
            {columns.map((column) => (
              <Box key={column.id} align="center" gap={1} pt={4} pb={3} role="columnheader" {...cell(column)}>
                {column.badge ? <Badge self="center">{column.badge}</Badge> : columns.some((one) => one.badge) && <Box h={22} />}
                <Text weight="semibold" align="center">
                  {column.name}
                </Text>
                {content(column.detail, { variant: "caption", align: "center" }, colors.fgMuted)}
                {column.action && <Box pt={1}>{column.action}</Box>}
              </Box>
            ))}
          </Box>
          {groups.map((group, g) => (
            <Box key={group.title ?? g}>
              {group.title && (
                <Box px={4} py={2} bg="surface" style={{ borderTopWidth: 1, borderColor: colors.line }}>
                  <Text variant="small" weight="semibold" role="heading">
                    {group.title}
                  </Text>
                </Box>
              )}
              {group.rows.map((row) => (
                <Box key={row.label} role="row" accessible aria-label={[row.label, row.detail, ...columns.map((column) => `${column.name}: ${words(row.values[column.id])}`)].filter(Boolean).join(", ")} style={{ borderTopWidth: 1, borderColor: colors.line }}>
                  <Box row pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}>
                    {columns.map((column) => (
                      <Box key={column.id} {...cell(column)} />
                    ))}
                  </Box>
                  <Text variant="caption" color="fgMuted" align="center" style={{ paddingTop: 10, paddingHorizontal: 12 }}>
                    {row.detail ? `${row.label} · ${row.detail}` : row.label}
                  </Text>
                  <Box row>
                    {columns.map((column) => {
                      const value = row.values[column.id];
                      return (
                        <Box key={column.id} align="center" justify="center" {...cell(column)} bg={undefined} pt={1} pb={2.5}>
                          {value === true ? <Icon as={CheckStrokeIcon} size={20} color="link" /> : value === false || value === undefined ? <Icon as={MinusStrokeIcon} size={20} color="fgMuted" /> : content(value, { variant: "small", weight: "medium", align: "center" }, colors.fg)}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </ScrollView>
    </Box>
  );
}
