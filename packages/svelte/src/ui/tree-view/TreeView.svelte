<script lang="ts">
  import { ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import type { Row, TreeViewItem, TreeViewProps } from "./tree-view";

  /**
   * Folders in folders: a list that opens and closes at every level. One stop for Tab; the arrow keys walk through the
   * rows and open or close them, and typing a letter jumps to the next name that starts with it.
   */
  let {
    items,
    defaultValue = "",
    onValueChange,
    defaultExpanded = [],
    onExpandedChange,
    class: className,
    value: chosen = $bindable(defaultValue),
    expanded: open = $bindable(defaultExpanded),
    ...rest
  }: TreeViewProps = $props();

  const choose = (next: string) => {
    chosen = next;
    onValueChange?.(next);
  };
  const setOpen = (next: readonly string[]) => {
    open = next;
    ((ids) => onExpandedChange?.([...ids]))(next);
  };
  let active = $state<string>();
  let root = $state<HTMLUListElement | null>(null);
  const rows = $derived.by(() => {
    const rows: Row[] = [];
    const walk = (list: readonly TreeViewItem[], parent?: string) =>
      list.forEach((item) => {
        rows.push({ item, parent });
        if (item.children && open.includes(item.id)) walk(item.children, item.id);
      });
    walk(items);
    return rows;
  });
  const shown = (id?: string) => rows.some((row) => row.item.id === id);
  const stop = $derived(shown(active) ? active : shown(chosen) ? chosen : rows[0]?.item.id);
  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((one) => one !== id) : [...open, id]);
  const pick = (item: TreeViewItem) => {
    if (item.disabled) return;
    choose(item.id);
    if (item.children) toggle(item.id);
  };
  const go = (id?: string) => {
    if (!id) return;
    active = id;
    root?.querySelector<HTMLElement>(`[data-tree-item="${CSS.escape(id)}"]`)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, item: TreeViewItem) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const at = rows.findIndex((row) => row.item.id === item.id);
    const isOpen = open.includes(item.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(rows[at + 1]?.item.id),
      ArrowUp: () => go(rows[at - 1]?.item.id),
      Home: () => go(rows[0]?.item.id),
      End: () => go(rows[rows.length - 1]?.item.id),
      ArrowRight: () => item.children && (isOpen ? go(item.children[0]?.id) : toggle(item.id)),
      ArrowLeft: () => (item.children && isOpen ? toggle(item.id) : go(rows[at].parent)),
      Enter: () => pick(item),
      " ": () => pick(item),
    };
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
    } else if (event.key.length === 1) {
      const letter = event.key.toLowerCase();
      go([...rows.slice(at + 1), ...rows.slice(0, at)].find((row) => row.item.label.toLowerCase().startsWith(letter))?.item.id);
    }
  };
</script>

{#snippet renderItems(list: readonly TreeViewItem[], level: number)}
  {#each list as item, i (item.id)}
    {@const isOpen = Boolean(item.children) && open.includes(item.id)}
    <li role="none" class="relative">
      <div
        role="treeitem"
        data-tree-item={item.id}
        aria-level={level}
        aria-posinset={i + 1}
        aria-setsize={list.length}
        aria-expanded={item.children ? isOpen : undefined}
        aria-selected={chosen === item.id}
        aria-disabled={item.disabled || undefined}
        tabindex={stop === item.id ? 0 : -1}
        onfocusin={() => (active = item.id)}
        onkeydown={(event) => onKeyDown(event, item)}
        onclick={() => pick(item)}
        style:padding-inline-start={`${(level - 1) * 1.25 + 0.375}rem`}
        class={cn(
          "flex h-8 cursor-pointer items-center gap-1.5 rounded-sm pr-2 text-small text-fg transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2 pointer-coarse:h-11",
          "aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent",
          chosen === item.id && "bg-primary-subtle font-medium text-link hover:bg-primary-subtle",
        )}
      >
        <ChevronRightStrokeIcon
          aria-hidden="true"
          class={cn(
            "size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-normal)",
            isOpen && "rotate-90",
            !item.children && "invisible",
          )}
        />
        {#if item.icon}
          <span aria-hidden="true" class={cn("flex shrink-0 [&_svg]:size-4", chosen !== item.id && "text-fg-muted")}>
            {#if typeof item.icon === "function"}
              {@render item.icon(isOpen)}
            {:else}
              <Render node={item.icon} />
            {/if}
          </span>
        {/if}
        <span class="min-w-0 flex-1 truncate">
          {item.label}
        </span>
        {#if item.detail}
          <span class="shrink-0 text-caption font-regular text-fg-muted"><Render node={item.detail} /></span>
        {/if}
      </div>
      {#if isOpen && item.children}
        <ul role="group" class="relative animate-fade-in">
          <!-- The line down from the parent, so the eye finds its level. -->
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 z-10 w-px bg-line"
            style:inset-inline-start={`${(level - 1) * 1.25 + 0.8125}rem`}
          ></span>
          {@render renderItems(item.children, level + 1)}
        </ul>
      {/if}
    </li>
  {/each}
{/snippet}

<ul bind:this={root} data-slot="tree-view" role="tree" class={cn("w-full text-left", className)} {...rest}>
  {@render renderItems(items, 1)}
</ul>
