import type { HTMLLiAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import type { FieldInputProps } from "../input-utils";

export const LABELS = {
  tags: "Tags",
  remove: "Remove {tag}",
  removed: "{tag} removed",
  added: "{tag} added",
  exists: "{tag} is already there",
};

export type TagChipProps = Omit<HTMLLiAttributes, "onkeydown"> & {
  /** Picture before the text, such as an avatar. */
  leading?: RenderNode;
  invalid?: boolean;
  /** Shows the remove button when set. */
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  /** Arrow keys and Backspace on the remove button. */
  onKeyDown?: (event: KeyboardEvent & { currentTarget: HTMLButtonElement }) => void;
};

/** Keys on a tag's remove button: arrows move, Backspace and Delete remove, any other text goes to the field. */
export function tagKeyDown(
  event: KeyboardEvent & { currentTarget: HTMLButtonElement },
  field: HTMLInputElement | null,
  remove: () => void,
) {
  const buttons = Array.from(event.currentTarget.closest("ul")?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]") ?? []);
  const at = buttons.indexOf(event.currentTarget);
  if (event.key === "ArrowLeft") buttons[Math.max(0, at - 1)]?.focus();
  else if (event.key === "ArrowRight") (buttons[at + 1] ?? field)?.focus();
  else if (event.key === "Backspace" || event.key === "Delete") {
    (buttons[at - 1] ?? field)?.focus();
    remove();
  } else return;
  event.preventDefault();
}

export type TagInputProps = Omit<FieldInputProps, "max" | "pattern"> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** The most tags the field takes. */
  max?: number;
  /** A regular expression every tag should match, such as an email address. Tags that don't are shown as errors. */
  pattern?: string;
  labels?: Partial<typeof LABELS>;
};
