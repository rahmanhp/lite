import { ArrowDownStrokeIcon, ArrowUpStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { Grip, Reorder } from "@/lib/reorder";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Text } from "./text";

const LABELS = { drag: "Move {name}", moved: "{name} is at position {position} of {total}.", up: "Move {name} up", down: "Move {name} down" };

export type SortableItem = {
  id: string;
  /** The name: shown on the row and read out while it moves. */
  label: string;
  detail?: string;
  icon?: ReactNode;
  disabled?: boolean;
};
export type SortableListProps<Item extends SortableItem> = Omit<BoxProps, "children"> & {
  items?: Item[];
  defaultItems?: Item[];
  onItemsChange?: (items: Item[]) => void;
  /** The content of a row, in place of the icon, label and detail. */
  renderItem?: (item: Item, index: number) => ReactNode;
  /** Up and down buttons next to the handle, for people who find dragging hard. Screen readers can always move a row. */
  moveButtons?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** A list people put in their own order: drag a row by its handle, or press the arrows. */
export function SortableList<Item extends SortableItem>({ items: itemsProp, defaultItems = [], onItemsChange, renderItem, moveButtons = false, labels, ...props }: SortableListProps<Item>) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [items, setItems] = useControlled(itemsProp, defaultItems, onItemsChange);
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    setItems(next);
  };
  return (
    <Box role="list" {...props}>
      <Reorder items={items} keyOf={(item) => item.id} onOrder={setItems} gap={8} moved={(position, total) => fill(l.moved, { name: "", position, total }).trim()}>
        {(item, index, handle) => (
          <Box row align="center" gap={1} pr={2} radius="md" border bg="bg" style={[{ minHeight: 56 }, item.disabled && { opacity: 0.6 }]}>
            {item.disabled ? <Box w={12} /> : handle({ label: fill(l.drag, { name: item.label }), children: <Grip /> })}
            <Box row flex align="center" gap={3} py={2}>
              {renderItem ? (
                renderItem(item, index)
              ) : (
                <>
                  {content(item.icon, { iconSize: 20 }, colors.fgMuted)}
                  <Box flex>
                    <Text weight="medium">{item.label}</Text>
                    {item.detail && (
                      <Text variant="small" color="fgMuted">
                        {item.detail}
                      </Text>
                    )}
                  </Box>
                </>
              )}
            </Box>
            {moveButtons && !item.disabled && (
              <Box row>
                <IconButton size="sm" color="fgMuted" disabled={index === 0} aria-label={fill(l.up, { name: item.label })} onPress={() => move(index, index - 1)}>
                  <ArrowUpStrokeIcon />
                </IconButton>
                <IconButton size="sm" color="fgMuted" disabled={index === items.length - 1} aria-label={fill(l.down, { name: item.label })} onPress={() => move(index, index + 1)}>
                  <ArrowDownStrokeIcon />
                </IconButton>
              </Box>
            )}
          </Box>
        )}
      </Reorder>
    </Box>
  );
}
