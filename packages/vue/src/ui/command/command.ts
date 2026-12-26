import {
  computed,
  type ComputedRef,
  type InjectionKey,
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  type Ref,
  ref,
  type ShallowRef,
  shallowReactive,
  shallowRef,
  useId,
  watch,
} from "vue";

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

export type CommandContext = {
  query: Ref<string>;
  /** The id of the highlighted option: focus stays in the search field. */
  active: Ref<string | undefined>;
  inputId: string;
  listId: string;
  list: ShallowRef<HTMLElement | null>;
  options: Map<string, Option>;
  /** The ids that fit what was typed. */
  matches: ComputedRef<Set<string>>;
  ready: Ref<boolean>;
  onKeydown: (event: KeyboardEvent) => void;
};

const CommandKey: InjectionKey<CommandContext> = Symbol("Command");
export const CommandGroupKey: InjectionKey<string> = Symbol("CommandGroup");

/** The search, the highlight and the keys of a Command or a Combobox. */
export function provideCommand(settings: { filter: () => CommandFilter; shouldFilter: () => boolean }): CommandContext {
  const query = ref("");
  const active = ref<string>();
  const list = shallowRef<HTMLElement | null>(null);
  const options = shallowReactive(new Map<string, Option>());
  const ready = ref(false);
  onMounted(() => (ready.value = true));

  const matches = computed(() => {
    const search = query.value.trim();
    const all = search === "" || !settings.shouldFilter();
    const filter = settings.filter();
    return new Set([...options].filter(([, option]) => all || Number(filter(option.text(), search)) > 0).map(([id]) => id));
  });

  // The order on the page, which is not always the order in which the options came.
  const rows = () => Array.from(list.value?.querySelectorAll<HTMLElement>("[role=option]:not([aria-disabled=true])") ?? []);
  const go = (row?: HTMLElement) => {
    if (!row) return;
    active.value = row.id;
    row.scrollIntoView?.({ block: "nearest" });
  };
  const first = () => {
    active.value = undefined;
    go(rows()[0]);
  };
  watch(query, first, { flush: "post" });
  watch(
    [matches, list],
    () => {
      if (!rows().some((row) => row.id === active.value)) first();
    },
    { flush: "post" },
  );

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing) return;
    const all = rows();
    const at = all.findIndex((row) => row.id === active.value);
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(all[at + 1]),
      ArrowUp: () => go(all[at - 1]),
      Home: () => go(all[0]),
      End: () => go(all[all.length - 1]),
      Enter: () => active.value && at >= 0 && options.get(active.value)?.run(),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]!();
  };

  const context = { query, active, inputId: useId(), listId: useId(), list, options, matches, ready, onKeydown };
  provide(CommandKey, context);
  return context;
}

export function useCommand() {
  const context = inject(CommandKey);
  if (!context) throw new Error("Command parts belong inside <Command>.");
  return context;
}

/** One option: tells the list what it is called and what it does. */
export function useCommandOption(element: Readonly<ShallowRef<HTMLElement | null>>, value: () => string | undefined, run: () => void) {
  const context = useCommand();
  const id = useId();
  const group = inject(CommandGroupKey, undefined);
  const text = ref("");
  // An option without a `value` goes by the words in it.
  const read = () => {
    if (element.value) text.value = element.value.textContent?.trim() ?? "";
  };
  onMounted(read);
  onUpdated(read);
  context.options.set(id, { text: () => value() ?? text.value, group, run });
  onBeforeUnmount(() => context.options.delete(id));
  return {
    id,
    shown: computed(() => context.matches.value.has(id)),
    active: computed(() => context.active.value === id),
    highlight: () => {
      context.active.value = id;
    },
  };
}
