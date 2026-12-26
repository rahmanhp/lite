import { ChevronDownStrokeIcon, ChevronsDownStrokeIcon, ChevronsUpStrokeIcon, ChevronUpStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { AccessibilityInfo, ScrollView } from "react-native";
import { useControlled } from "@/lib/controlled";
import { fill, searchable as plain } from "@/lib/fill";
import { Box, type BoxProps } from "./box";
import { CheckMark } from "./checkbox";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { SearchInput } from "./search-input";
import { Text } from "./text";

const LABELS = {
  available: "Available",
  chosen: "Chosen",
  search: "Search {list}",
  empty: "Nothing here",
  noMatch: "Nothing found",
  count: "{selected} of {total}",
  add: "Move selected to {list}",
  addAll: "Move all to {list}",
  moved: "{count} moved to {list}",
};

export type TransferItem = { id: string; label: string; detail?: string; disabled?: boolean };
export type TransferListProps = Omit<BoxProps, "children"> & {
  items: TransferItem[];
  /** Ids in the second list, in their order. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Shows a search field above each list. */
  searchable?: boolean;
  labels?: Partial<typeof LABELS>;
};
type PaneProps = { title: string; items: TransferItem[]; picked: string[]; onPick: (ids: string[]) => void; searchable: boolean; labels: typeof LABELS };

function Pane({ title, items, picked, onPick, searchable, labels: l }: PaneProps) {
  const [query, setQuery] = useState("");
  const rows = items.filter((item) => plain(`${item.label} ${item.detail ?? ""}`).includes(plain(query.trim())));
  return (
    <Box radius="card" border bg="bg" style={{ overflow: "hidden" }}>
      <Box row align="center" justify="between" gap={2} h={44} px={3}>
        <Text variant="small" weight="semibold" role="heading" truncate>
          {title}
        </Text>
        <Text variant="caption" color="fgMuted" tabular>
          {fill(l.count, { selected: picked.length, total: items.length })}
        </Text>
      </Box>
      <Box h={1} bg="line" />
      {searchable && (
        <Box p={2} pb={0}>
          <SearchInput size="sm" aria-label={fill(l.search, { list: title })} placeholder={fill(l.search, { list: title })} value={query} onValueChange={setQuery} />
        </Box>
      )}
      <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" role="list" aria-label={title} style={{ height: 200 }} contentContainerStyle={{ padding: 4 }}>
        {rows.map((item) => {
          const on = picked.includes(item.id);
          return (
            <Pressable key={item.id} row align="center" gap={3} px={2} radius="md" pressedBg="muted" hitSlop={0} role="checkbox" aria-checked={on} aria-label={[item.label, item.detail].filter(Boolean).join(", ")} disabled={item.disabled} onPress={() => onPick(on ? picked.filter((other) => other !== item.id) : [...picked, item.id])} style={{ minHeight: 44 }}>
              <CheckMark checked={on} />
              <Box flex>
                <Text truncate>{item.label}</Text>
              </Box>
              {item.detail && (
                <Text variant="caption" color="fgMuted" style={{ flexShrink: 0 }}>
                  {item.detail}
                </Text>
              )}
            </Pressable>
          );
        })}
        {rows.length === 0 && (
          <Text variant="small" color="fgMuted" align="center" style={{ paddingVertical: 32 }}>
            {items.length === 0 ? l.empty : l.noMatch}
          </Text>
        )}
      </ScrollView>
    </Box>
  );
}

/** Two lists, one above the other. Check items and move them with the buttons between the lists. */
export function TransferList({ items, value: valueProp, defaultValue = [], onValueChange, searchable = true, labels, ...props }: TransferListProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = value.flatMap((id) => items.find((item) => item.id === id) ?? []);
  const available = items.filter((item) => !value.includes(item.id));
  const pickedIn = (list: TransferItem[]) => list.filter((item) => picked.includes(item.id)).map((item) => item.id);
  const freeIn = (list: TransferItem[]) => list.filter((item) => !item.disabled).map((item) => item.id);
  const move = (ids: string[], to: "available" | "chosen") => {
    setValue(to === "chosen" ? [...value, ...ids] : value.filter((id) => !ids.includes(id)));
    setPicked(picked.filter((id) => !ids.includes(id)));
    AccessibilityInfo.announceForAccessibility(fill(l.moved, { count: ids.length, list: l[to] }));
  };
  const pane = (list: TransferItem[], here: "available" | "chosen") => (
    <Pane title={l[here]} items={list} picked={pickedIn(list)} onPick={(ids) => setPicked([...picked.filter((id) => !list.some((item) => item.id === id)), ...ids])} searchable={searchable} labels={l} />
  );
  const actions = [
    { label: fill(l.addAll, { list: l.chosen }), ids: freeIn(available), to: "chosen", icon: <ChevronsDownStrokeIcon /> },
    { label: fill(l.add, { list: l.chosen }), ids: pickedIn(available), to: "chosen", icon: <ChevronDownStrokeIcon /> },
    { label: fill(l.add, { list: l.available }), ids: pickedIn(chosen), to: "available", icon: <ChevronUpStrokeIcon /> },
    { label: fill(l.addAll, { list: l.available }), ids: freeIn(chosen), to: "available", icon: <ChevronsUpStrokeIcon /> },
  ] as const;
  return (
    <Box gap={3} {...props}>
      {pane(available, "available")}
      <Box row justify="center" gap={2}>
        {actions.map(({ label, ids, to, icon }) => (
          <IconButton key={label} variant="secondary" aria-label={label} disabled={ids.length === 0} onPress={() => move(ids, to)}>
            {icon}
          </IconButton>
        ))}
      </Box>
      {pane(chosen, "chosen")}
    </Box>
  );
}
