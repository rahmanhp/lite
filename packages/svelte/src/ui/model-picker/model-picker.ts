import type { HTMLButtonAttributes } from "svelte/elements";

export type Model = {
  id: string;
  name: string;
  /** One short line on what the model is good at. */
  description?: string;
  /** A model outside the plan: shown, but it cannot be chosen. Say why in `description`. */
  disabled?: boolean;
};

export const LABELS = { model: "Model" };

export type ModelPickerProps = Omit<HTMLButtonAttributes, "value" | "children"> & {
  models: Model[];
  /** Id of the model in use. */
  value: string;
  onValueChange?: (id: string) => void;
  labels?: Partial<typeof LABELS>;
};
