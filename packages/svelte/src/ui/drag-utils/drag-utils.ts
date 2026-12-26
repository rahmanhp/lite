import type { Modifiers } from "@dnd-kit/abstract";
import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import {
  Accessibility,
  defaultPreset,
  DragDropManager,
  type DragDropManagerInput,
  KeyboardSensor,
  PointerActivationConstraints,
  PointerSensor,
} from "@dnd-kit/dom";
import { onDestroy } from "svelte";

/** Shared by Kanban and Sortable List: how @dnd-kit/svelte is set up. */

/** The components read out what happens in their own words, so dnd-kit only gives the help text. */
const dragPlugins = (help: string) => [
  ...defaultPreset.plugins.filter((plugin) => plugin !== Accessibility),
  Accessibility.configure({
    screenReaderInstructions: { draggable: help },
    announcements: { dragstart: () => undefined, dragend: () => undefined },
  }),
];

/** A mouse starts to drag after a few pixels, so a click stays a click; a finger holds first, so the page can scroll. */
const pointer = PointerSensor.configure({
  activationConstraints: (event) =>
    event.pointerType === "mouse"
      ? [new PointerActivationConstraints.Distance({ value: 5 })]
      : [new PointerActivationConstraints.Delay({ value: 200, tolerance: 6 })],
});

/** For parts that are dragged by a handle. The handle never scrolls the page, so a finger starts as soon as a mouse. */
const handleSensors = [
  PointerSensor.configure({ activationConstraints: [new PointerActivationConstraints.Distance({ value: 4 })] }),
  KeyboardSensor,
];

/** Space picks up and drops. Enter only drops, so that it can open a card. */
export const spaceSensors = [
  pointer,
  KeyboardSensor.configure({
    keyboardCodes: { ...KeyboardSensor.defaults.keyboardCodes, start: ["Space"], end: ["Space", "Enter"] },
  }),
];

/** Rows only go up and down, whatever the pointer does. */
export const upAndDown: Modifiers<DragDropManager> = [...defaultPreset.modifiers, RestrictToVerticalAxis];

/**
 * The props of a `<DragDropProvider>`. It would set its own manager up only after the rows are there, which then keep the
 * help text of dnd-kit, so the manager is made here with everything in it.
 */
export function dragSetup(help: string, { sensors = handleSensors, modifiers }: Pick<DragDropManagerInput, "sensors" | "modifiers"> = {}) {
  const options = { plugins: dragPlugins(help), sensors, modifiers };
  const manager = new DragDropManager(options);
  onDestroy(() => manager.destroy());
  return { manager, ...options };
}

export function arrayMove<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
