import { getContext, onMount, setContext, untrack } from "svelte";
import { SvelteMap } from "svelte/reactivity";

/** How well an item fits what was typed: 0 or `false` hides it. */
export type CommandFilter = (value: string, search: string) => number | boolean;

/** Every word that was typed has to be somewhere in the item, in any order. */
export const defaultFilter: CommandFilter = (value, search) => {
  const text = value.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
};

type Option = { text: () => string; group?: string; run: () => void };

const COMMAND = Symbol("Command");
const GROUP = Symbol("CommandGroup");

/** The search, the highlight and the keys of a Command or a Combobox. */
export class CommandState {
  query = $state("");
  /** The id of the highlighted option: focus stays in the search field. */
  active = $state<string>();
  list = $state.raw<HTMLElement | null>(null);
  ready = $state(false);
  options = new SvelteMap<string, Option>();
  readonly inputId: string;
  readonly listId: string;
  /** The ids that fit what was typed. */
  matches = $derived.by(() => new Set([...this.options].filter(([, option]) => this.fits(option.text())).map(([id]) => id)));

  constructor(
    id: string,
    private settings: { filter: () => CommandFilter; shouldFilter: () => boolean },
  ) {
    this.inputId = `${id}-input`;
    this.listId = `${id}-list`;
    setContext(COMMAND, this);
    onMount(() => {
      this.ready = true;
    });
    $effect(() => {
      void this.query;
      untrack(this.first);
    });
    $effect(() => {
      void [this.matches, this.list];
      untrack(() => {
        if (!this.rows().some((row) => row.id === this.active)) this.first();
      });
    });
  }

  fits(text: string) {
    const search = this.query.trim();
    return search === "" || !this.settings.shouldFilter() || Number(this.settings.filter()(text, search)) > 0;
  }

  // The order on the page, which is not always the order in which the options came.
  private rows = () => Array.from(this.list?.querySelectorAll<HTMLElement>("[role=option]:not([aria-disabled=true])") ?? []);
  private go = (row?: HTMLElement) => {
    if (!row) return;
    this.active = row.id;
    row.scrollIntoView?.({ block: "nearest" });
  };
  private first = () => {
    this.active = undefined;
    this.go(this.rows()[0]);
  };

  onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing) return;
    const all = this.rows();
    const at = all.findIndex((row) => row.id === this.active);
    const keys: Record<string, () => void> = {
      ArrowDown: () => this.go(all[at + 1]),
      ArrowUp: () => this.go(all[at - 1]),
      Home: () => this.go(all[0]),
      End: () => this.go(all[all.length - 1]),
      Enter: () => this.active && at >= 0 && this.options.get(this.active)?.run(),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]();
  };
}

export function useCommand() {
  const command = getContext<CommandState | undefined>(COMMAND);
  if (!command) throw new Error("Command parts belong inside <Command>.");
  return command;
}

export const setGroup = (id: string) => setContext(GROUP, id);
export const useGroup = () => getContext<string | undefined>(GROUP);
