import type { HTMLAttributes } from "svelte/elements";

export const LABELS = { edit: "Edit {name}", saving: "Saving", error: "Your change was not saved. Try again." };

export type InlineEditProps = Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onchange" | "children"> & {
  /** What the text is, such as "Project name". Names the button and the field. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Called with the new text by Enter or when the field loses focus. While a promise runs the field waits; if it fails, the field stays open. */
  onSave?: (value: string) => void | Promise<unknown>;
  /** Shown while there is no text. */
  placeholder?: string;
  /** An empty text is not saved: the old one comes back. */
  required?: boolean;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};
