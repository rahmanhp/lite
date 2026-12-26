<script lang="ts">
  import { CheckStrokeIcon, ChevronRightStrokeIcon, MinusStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { checkboxVariants } from "../checkbox";
  import { type CheckboxTreeProps, free, leaves, type Row, type TreeItem } from "./checkbox-tree";

  /**
   * Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows
   * a dash. One Tab stop: the arrow keys move, open and close, and Space checks.
   */
  let {
    items,
    defaultValue = [],
    onValueChange,
    defaultExpanded = [],
    name,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: CheckboxTreeProps = $props();

  const id = $props.id();
  let list = $state<HTMLUListElement | null>(null);
  const setValue = (next: string[]) => {
    value = next;
    onValueChange?.(next);
  };
  let expanded = $state.raw(untrack(() => defaultExpanded));
  let focused = $state<string | undefined>(untrack(() => items[0]?.id));
  const flatten = (branch: TreeItem[], level: number, parent: string | null): Row[] =>
    branch.flatMap((item, index) => [
      { item, level, parent, index, count: branch.length },
      ...(item.children?.length && expanded.includes(item.id) ? flatten(item.children, level + 1, item.id) : []),
    ]);
  const rows = $derived(flatten(items, 1, null));
  // The row with the Tab stop can be inside a branch that was closed.
  const stop = $derived(rows.some((row) => row.item.id === focused) ? focused : rows[0]?.item.id);
  const stateOf = (item: TreeItem) => {
    const ids = leaves(item).map((leaf) => leaf.id);
    const on = ids.filter((leaf) => value.includes(leaf)).length;
    return on === 0 ? "unchecked" : on === ids.length ? "checked" : "indeterminate";
  };
  const toggle = (item: TreeItem) => {
    const ids = free(item);
    if (ids.length === 0) return;
    const on = ids.every((leaf) => value.includes(leaf));
    setValue(on ? value.filter((leaf) => !ids.includes(leaf)) : [...value, ...ids.filter((leaf) => !value.includes(leaf))]);
  };
  const setOpen = (item: TreeItem, open: boolean) =>
    (expanded = open ? [...expanded.filter((other) => other !== item.id), item.id] : expanded.filter((other) => other !== item.id));
  const focus = (itemId: string | null | undefined) => {
    if (!itemId) return;
    focused = itemId;
    list?.querySelector<HTMLElement>(`[id="${CSS.escape(`${id}-${itemId}`)}"]`)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, at: number) => {
    const { item, parent } = rows[at];
    const open = Boolean(item.children?.length) && expanded.includes(item.id);
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowDown") focus(rows[at + 1]?.item.id);
    else if (event.key === "ArrowUp") focus(rows[at - 1]?.item.id);
    else if (event.key === "Home") focus(rows[0].item.id);
    else if (event.key === "End") focus(rows[rows.length - 1].item.id);
    else if (event.key === "ArrowRight") {
      if (open) focus(rows[at + 1]?.item.id);
      else if (item.children?.length) setOpen(item, true);
    } else if (event.key === "ArrowLeft") {
      if (open) setOpen(item, false);
      else focus(parent);
    } else if (event.key === " " || event.key === "Enter") toggle(item);
    else if (/^\p{L}|\p{N}$/u.test(event.key) && event.key.length === 1) {
      // A letter goes to the next row that starts with it.
      const after = [...rows.slice(at + 1), ...rows.slice(0, at + 1)];
      focus(after.find((row) => row.item.label.toLowerCase().startsWith(event.key.toLowerCase()))?.item.id);
    } else return;
    event.preventDefault();
  };
</script>

<ul
  bind:this={list}
  role="tree"
  data-slot="checkbox-tree"
  class={cn("flex w-full flex-col gap-0.5 text-small text-fg", className)}
  {...rest}
>
  {#each rows as { item, level, index, count }, at (item.id)}
    {@const branch = Boolean(item.children?.length)}
    {@const open = branch && expanded.includes(item.id)}
    {@const state = stateOf(item)}
    <!-- A tree of checkboxes says what is on with aria-checked; aria-selected next to it would say it twice. eslint-disable-next-line jsx-a11y/role-has-required-aria-props -->
    <!-- svelte-ignore a11y_role_has_required_aria_props -->
    <li
      id={`${id}-${item.id}`}
      role="treeitem"
      tabindex={item.id === stop ? 0 : -1}
      aria-level={level}
      aria-posinset={index + 1}
      aria-setsize={count}
      aria-expanded={branch ? open : undefined}
      aria-checked={state === "indeterminate" ? "mixed" : state === "checked"}
      aria-disabled={item.disabled || undefined}
      onfocusin={() => (focused = item.id)}
      onkeydown={(event) => onKeyDown(event, at)}
      onclick={() => toggle(item)}
      style:padding-left={`${(level - 1) * 1.5}rem`}
      class={cn(
        "flex min-h-8 items-center gap-2 rounded-md pr-2 transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2",
        item.disabled ? "cursor-not-allowed text-fg-subtle" : "cursor-pointer",
        level > 1 && "animate-fade-in",
      )}
    >
      {#if branch}
        <span
          aria-hidden="true"
          onclick={(event) => {
            event.stopPropagation();
            setOpen(item, !open);
          }}
          class="-mr-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:text-fg"
        >
          <ChevronRightStrokeIcon class={cn("size-4 transition-transform duration-(--duration-slow)", open && "rotate-90")} />
        </span>
      {:else}
        <span class="-mr-1 w-6 shrink-0"></span>
      {/if}
      <span
        aria-hidden="true"
        data-state={state}
        class={cn(checkboxVariants({ size: "md" }), "cursor-[inherit]", item.disabled && "opacity-50")}
      >
        {#if state === "checked"}
          <CheckStrokeIcon class="animate-spring-in" />
        {/if}{#if state === "indeterminate"}
          <MinusStrokeIcon />
        {/if}
      </span>
      <span class="min-w-0 flex-1 truncate">
        {item.label}
      </span>
      {#if item.detail}
        <span class="shrink-0 text-caption text-fg-muted">{item.detail}</span>
      {/if}
    </li>
  {/each}
</ul>
{#if name}
  {#each value as leaf (leaf)}
    <input type="hidden" {name} value={leaf} />
  {/each}
{/if}
