import type { Modifiers } from "@dnd-kit/abstract";
import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { Accessibility, defaultPreset, type DragDropManager, KeyboardSensor, PointerSensor } from "@dnd-kit/dom";

/** Shared by Kanban and Sortable List: how @dnd-kit/vue is set up. */

/** The components read out what happens in their own words, so dnd-kit only gives the help text. */
export const dragPlugins = (help: string) => [
  ...defaultPreset.plugins.filter((plugin) => plugin !== Accessibility),
  Accessibility.configure({
    screenReaderInstructions: { draggable: help },
    announcements: { dragstart: () => undefined, dragend: () => undefined },
  }),
];

/** Space picks up and drops. Enter only drops, so that it can open a card. */
export const spaceSensors = [
  PointerSensor,
  KeyboardSensor.configure({
    keyboardCodes: { ...KeyboardSensor.defaults.keyboardCodes, start: ["Space"], end: ["Space", "Enter"] },
  }),
];

/** Rows only go up and down, whatever the pointer does. */
export const upAndDown: Modifiers<DragDropManager> = [...defaultPreset.modifiers, RestrictToVerticalAxis];

export function arrayMove<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
