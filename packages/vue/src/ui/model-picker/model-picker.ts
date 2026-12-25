export type Model = {
  id: string;
  name: string;
  /** One short line on what the model is good at. */
  description?: string;
  /** A model outside the plan: shown, but it cannot be chosen. Say why in `description`. */
  disabled?: boolean;
};

export const LABELS = { model: "Model" };
