import { useState } from "react";
import { useControlled } from "@/lib/controlled";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { CheckMark } from "./checkbox";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { open: "Open", close: "Close" };

export type TreeItem = {
  id: string;
  label: string;
  /** Text at the end of the row, such as a number of files. */
  detail?: string;
  disabled?: boolean;
  children?: TreeItem[];
};
export type CheckboxTreeProps = Omit<BoxProps, "children"> & {
  items: TreeItem[];
  /** Ids of the checked items at the ends of the branches. A branch follows from what is in it. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Ids of the branches that start open. */
  defaultExpanded?: string[];
  labels?: Partial<typeof LABELS>;
};

const leaves = (item: TreeItem): TreeItem[] => (item.children?.length ? item.children.flatMap(leaves) : [item]);
const free = (item: TreeItem): string[] => (item.disabled ? [] : item.children?.length ? item.children.flatMap(free) : [item.id]);

/** Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows a dash. */
export function CheckboxTree({ items, value: valueProp, defaultValue = [], onValueChange, defaultExpanded = [], labels, ...props }: CheckboxTreeProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const stateOf = (item: TreeItem) => {
    const all = leaves(item);
    const on = all.filter((leaf) => value.includes(leaf.id)).length;
    return on === 0 ? false : on === all.length ? true : "indeterminate";
  };
  const toggle = (item: TreeItem) => {
    const ids = free(item);
    if (ids.length === 0) return;
    const on = ids.every((leaf) => value.includes(leaf));
    setValue(on ? value.filter((leaf) => !ids.includes(leaf)) : [...value, ...ids.filter((leaf) => !value.includes(leaf))]);
  };
  const rows = (branch: TreeItem[], level: number) =>
    branch.map((item) => {
      const parent = Boolean(item.children?.length);
      const open = parent && expanded.includes(item.id);
      const state = stateOf(item);
      return (
        <Box key={item.id}>
          <Box row align="center" style={{ paddingStart: level * 24 }}>
            {parent ? (
              <Pressable align="center" justify="center" w={36} h={44} hitSlop={0} aria-expanded={open} aria-label={`${open ? l.close : l.open} ${item.label}`} onPress={() => setExpanded(open ? expanded.filter((other) => other !== item.id) : [...expanded, item.id])}>
                <TurningChevron tree open={open} size={18} />
              </Pressable>
            ) : (
              <Box w={36} />
            )}
            <Pressable row flex align="center" gap={3} pr={2} radius="md" pressedBg="muted" hitSlop={0} role="checkbox" aria-checked={state === "indeterminate" ? "mixed" : state} aria-label={[item.label, item.detail].filter(Boolean).join(", ")} disabled={item.disabled} onPress={() => toggle(item)} style={{ minHeight: 44 }}>
              <CheckMark checked={state} />
              <Box flex>
                <Text truncate>{item.label}</Text>
              </Box>
              {item.detail && (
                <Text variant="caption" color="fgMuted" style={{ flexShrink: 0 }}>
                  {item.detail}
                </Text>
              )}
            </Pressable>
          </Box>
          {open && rows(item.children!, level + 1)}
        </Box>
      );
    });
  return (
    <Box role="group" {...props}>
      {rows(items, 0)}
    </Box>
  );
}
