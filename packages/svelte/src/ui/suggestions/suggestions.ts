import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import { createContext } from "@/lib/context";

export type Layout = "row" | "list";

export const LayoutContext = createContext<Layout>("row");

export type SuggestionsProps = HTMLAttributes<HTMLUListElement> & {
  /** Pills that wrap, or rows with a line between them. */
  layout?: Layout;
  /** Names the group, such as "Suggestions". */
  "aria-label": string;
};

export type SuggestionProps = Omit<HTMLButtonAttributes, "onselect" | "value"> & {
  /** Called with the prompt: `value`, or the text of the button. */
  onSelect?: (text: string) => void;
  /** The prompt to send when it is longer than the text on screen. */
  value?: string;
};
