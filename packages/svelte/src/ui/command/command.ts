import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
import type { CommandFilter } from "./command.svelte";

export type CommandProps = HTMLAttributes<HTMLDivElement> & {
  /** Names the search field for screen readers. */
  label?: string;
  /** Decides which items fit what was typed. By default every word has to be in the item. */
  filter?: CommandFilter;
  /** Turn it off when the results are already filtered, on a server for example. */
  shouldFilter?: boolean;
};

export type CommandInputProps = Omit<HTMLInputAttributes, "value"> & {
  /** What was typed. Leave it out to let Command keep it. */
  value?: string;
  onValueChange?: (query: string) => void;
};

export type CommandListProps = HTMLAttributes<HTMLDivElement> & {
  /** Names the results for screen readers. */
  label?: string;
};

export type CommandGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { heading?: string; children?: Snippet };

export type CommandItemProps = Omit<HTMLAttributes<HTMLDivElement>, "onselect"> & {
  /** What the search looks at. The words in the item when left out. */
  value?: string;
  disabled?: boolean;
  /** A press, or Enter while it is highlighted. */
  onSelect?: () => void;
};
