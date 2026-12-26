import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";

export type TreeViewItem = {
  id: string;
  label: string;
  /** An icon before the label. A function gets whether the item is open, for a folder that opens. */
  icon?: ReactNode | ((open: boolean) => ReactNode);
  /** A short text at the end, such as a count. */
  detail?: ReactNode;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
};
export type TreeViewProps = Omit<BoxProps, "children"> & {
  /** Names the tree for screen readers. */
  "aria-label": string;
  items: readonly TreeViewItem[];
  /** The id of the chosen item. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** The ids of the open items. */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
};

/** Folders in folders: a list that opens and closes at every level. */
export function TreeView({ items, value: valueProp, defaultValue = "", onValueChange, expanded: expandedProp, defaultExpanded = [], onExpandedChange, ...props }: TreeViewProps) {
  const colors = useColors();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [expanded, setExpanded] = useControlled<readonly string[]>(expandedProp, defaultExpanded, onExpandedChange as (ids: readonly string[]) => void);
  const rows = (branch: readonly TreeViewItem[], level: number): ReactNode =>
    branch.map((item) => {
      const folder = item.children !== undefined;
      const open = folder && expanded.includes(item.id);
      const on = item.id === value;
      return (
        <Box key={item.id}>
          <Pressable
            row
            align="center"
            gap={2}
            pr={2}
            h={44}
            hitSlop={0}
            radius="md"
            bg={on ? "primarySubtle" : undefined}
            pressedBg="muted"
            aria-label={item.label}
            aria-expanded={folder ? open : undefined}
            aria-selected={on}
            disabled={item.disabled}
            onPress={() => {
              setValue(item.id);
              if (folder) setExpanded(open ? expanded.filter((id) => id !== item.id) : [...expanded, item.id]);
            }}
            style={{ paddingStart: 8 + level * 20 }}
          >
            <Box w={18}>{folder && <TurningChevron tree open={open} size={18} />}</Box>
            {content(typeof item.icon === "function" ? item.icon(open) : item.icon, { iconSize: 20 }, on ? colors.link : colors.fgMuted)}
            <Box flex>{content(item.label, { variant: "body", truncate: true, weight: on ? "medium" : undefined }, on ? colors.link : colors.fg)}</Box>
            {content(item.detail, { variant: "caption" }, colors.fgMuted)}
          </Pressable>
          {open && rows(item.children!, level + 1)}
        </Box>
      );
    });
  return (
    <Box role="tree" {...props}>
      {rows(items, 0)}
    </Box>
  );
}
