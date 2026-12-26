import type { HTMLTextareaAttributes } from "svelte/elements";
import type { PickablePerson } from "../people-picker";

export const LABELS = { people: "People to mention" };

export type MentionInputProps = Omit<HTMLTextareaAttributes, "value" | "defaultValue" | "onchange" | "ref" | "children"> & {
  people: PickablePerson[];
  value?: string;
  defaultValue?: string;
  /** The text, and the ids of the people whose names are in it. */
  onValueChange?: (value: string, mentioned: string[]) => void;
  /** Called with what is typed after the @, to load others from a server. */
  onSearch?: (query: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Text box and the copy behind it: the same type, padding and wrapping, so the marks sit under the words. */
export const TEXT = "col-start-1 row-start-1 w-full min-w-0 px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap";

export const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
