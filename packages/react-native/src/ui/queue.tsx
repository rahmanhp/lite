import { ArrowUpStrokeIcon, CancelStrokeIcon, PencilStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { content } from "@/lib/content";
import { Grip, Reorder } from "@/lib/reorder";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Text } from "./text";

const LABELS = {
  title: "Up next",
  count: (count: number) => (count === 1 ? "1 message waiting" : `${count} messages waiting`),
  move: (text: string) => `Move ${text}`,
  up: "Move up",
  down: "Move down",
  moved: (place: number, count: number) => `Moved to ${place} of ${count}`,
  send: (text: string) => `Send ${text} now`,
  edit: (text: string) => `Edit ${text}`,
  remove: (text: string) => `Remove ${text}`,
};

export type QueueItem = {
  id: string;
  text: string;
  /** One line under the text, such as the files that go with it. */
  details?: ReactNode;
};
export type QueueProps = Omit<BoxProps, "children"> & {
  title?: string;
  /** In the order they are sent. Renders nothing when it is empty. */
  items: QueueItem[];
  /** Called with the new order after a drag, and without the item after Remove. */
  onItemsChange: (items: QueueItem[]) => void;
  /** Shows Send now when set. It stops the current reply and sends this one. */
  onSendNow?: (item: QueueItem) => void;
  /** Shows Edit when set. Put the text back in PromptInput. */
  onEdit?: (item: QueueItem) => void;
  labels?: Partial<typeof LABELS>;
};

/** Messages that wait until the assistant is done. Drag the dots to change the order. */
export function Queue({ title, items, onItemsChange, onSendNow, onEdit, labels, ...props }: QueueProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const count = l.count(items.length);
  useAnnounce(count);
  if (items.length === 0) return null;
  return (
    <Box radius="card" border bg="bg" p={1.5} aria-label={title ?? l.title} {...props}>
      <Box row align="center" justify="between" gap={3} px={2} pt={1} pb={1.5}>
        <Text variant="caption" weight="medium">
          {title ?? l.title}
        </Text>
        <Text variant="caption" color="fgMuted">
          {count}
        </Text>
      </Box>
      <Reorder items={items} keyOf={(item) => item.id} onOrder={onItemsChange} moved={l.moved} up={l.up} down={l.down}>
        {(item, _, handle) => (
          <Box row align="center" gap={1} py={1} pr={1}>
            {handle({ label: l.move(item.text), children: <Grip /> })}
            <Box flex>
              <Text variant="small" numberOfLines={2}>
                {item.text}
              </Text>
              {content(item.details, { variant: "caption", truncate: true }, colors.fgMuted)}
            </Box>
            {onSendNow && (
              <IconButton size="sm" color="fgMuted" aria-label={l.send(item.text)} onPress={() => onSendNow(item)}>
                <ArrowUpStrokeIcon />
              </IconButton>
            )}
            {onEdit && (
              <IconButton size="sm" color="fgMuted" aria-label={l.edit(item.text)} onPress={() => onEdit(item)}>
                <PencilStrokeIcon />
              </IconButton>
            )}
            <IconButton size="sm" color="fgMuted" aria-label={l.remove(item.text)} onPress={() => onItemsChange(items.filter((other) => other.id !== item.id))}>
              <CancelStrokeIcon />
            </IconButton>
          </Box>
        )}
      </Reorder>
    </Box>
  );
}
