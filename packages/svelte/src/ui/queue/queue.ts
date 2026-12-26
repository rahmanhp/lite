import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  title: "Up next",
  count: (count: number) => (count === 1 ? "1 message waiting" : `${count} messages waiting`),
  move: (text: string) => `Move ${text}`,
  /** How to use the handle with a keyboard. */
  moveHint: "Use the up and down arrow keys to change the place.",
  moved: (place: number, count: number) => `Moved to ${place} of ${count}`,
  send: (text: string) => `Send ${text} now`,
  edit: (text: string) => `Edit ${text}`,
  remove: (text: string) => `Remove ${text}`,
};

export type QueueItem = {
  id: string;
  text: string;
  /** One line under the text, such as the files that go with it. */
  details?: RenderNode;
};

export type QueueProps = Omit<HTMLAttributes<HTMLElement>, "children" | "title"> & {
  title?: string;
  /** In the order they are sent. Renders nothing when it is empty. */
  items: QueueItem[];
  /** Called with the new order after a drag or an arrow key, and without the item after Remove. */
  onItemsChange?: (items: QueueItem[]) => void;
  /** Shows Send now when set. It stops the current reply and sends this one. */
  onSendNow?: (item: QueueItem) => void;
  /** Shows Edit when set. Put the text back in Prompt Input. */
  onEdit?: (item: QueueItem) => void;
  labels?: Partial<typeof LABELS>;
};

export type RowProps = {
  item: QueueItem;
  labels: typeof LABELS;
  hint: string;
  dragging: boolean;
  onGrab: (event: PointerEvent & { currentTarget: HTMLElement }) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
  onSendNow?: () => void;
  onEdit?: () => void;
};
