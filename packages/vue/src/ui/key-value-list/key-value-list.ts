import type { VNodeChild } from "vue";

export const LABELS = { copy: "Copy {name}", copied: "Copied", empty: "Not set" };

export type KeyValueItem = {
  /** The name of the fact. */
  label: string;
  /** The fact. Leave it out when it is not known: the row says so. */
  value?: VNodeChild;
  icon?: VNodeChild;
  /** Adds a button that copies this text. */
  copy?: string;
};
