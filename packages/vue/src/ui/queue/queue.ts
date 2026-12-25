import type { VNodeChild } from "vue";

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
  details?: VNodeChild;
};

export const SPRING = { type: "spring", stiffness: 500, damping: 40 } as const;
