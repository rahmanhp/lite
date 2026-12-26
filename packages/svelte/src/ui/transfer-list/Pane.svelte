<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { checkboxVariants } from "../checkbox";
  import { fill } from "../input-utils";
  import { SearchInput } from "../search-input";
  import type { PaneProps, TransferItem } from "./transfer-list";

  let { title, items, picked, onPick, onMove, searchable, labels: l }: PaneProps = $props();

  const id = $props.id();
  let list = $state<HTMLUListElement | null>(null);
  let query = $state("");
  let wanted = $state(0);
  const rows = $derived(items.filter((item) => `${item.label} ${item.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())));
  const active = $derived(Math.min(wanted, rows.length - 1));
  const free = $derived(rows.filter((item) => !item.disabled).map((item) => item.id));
  const on = $derived(free.filter((item) => picked.includes(item)).length);
  const toggle = (item: TransferItem) => {
    if (!item.disabled) onPick(picked.includes(item.id) ? picked.filter((other) => other !== item.id) : [...picked, item.id]);
  };
  const go = (to: number) => {
    wanted = to;
    const box = list;
    const row = box?.children[to] as HTMLElement | undefined;
    if (!box || !row) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 4;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 4;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (rows.length === 0) return;
    if (event.key === "ArrowDown") go(Math.min(rows.length - 1, active + 1));
    else if (event.key === "ArrowUp") go(Math.max(0, active - 1));
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(rows.length - 1);
    else if (event.key === " ") toggle(rows[active]);
    else if (event.key === "Enter") onMove(picked.length > 0 ? picked : rows[active].disabled ? [] : [rows[active].id]);
    else if (event.key.toLowerCase() === "a" && (event.metaKey || event.ctrlKey)) onPick(on === free.length ? [] : free);
    else return;
    event.preventDefault();
  };
</script>

<section aria-labelledby={`${id}-title`} class="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-bg">
  <header class="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
    <h3 id={`${id}-title`} class="truncate text-small font-medium text-fg">{title}</h3>
    <span class="shrink-0 text-caption text-fg-muted tabular-nums">{fill(l.count, { selected: picked.length, total: items.length })}</span>
  </header>
  {#if searchable}
    <div class="border-b border-line p-2">
      <SearchInput
        size="sm"
        aria-label={fill(l.search, { list: title })}
        placeholder={fill(l.search, { list: title })}
        value={query}
        onValueChange={(next) => {
          query = next;
          wanted = 0;
        }}
      />
    </div>
  {/if}
  <div class="relative h-56">
    <ul
      bind:this={list}
      role="listbox"
      tabindex={0}
      aria-multiselectable="true"
      aria-labelledby={`${id}-title`}
      aria-activedescendant={active >= 0 ? `${id}-${rows[active].id}` : undefined}
      onkeydown={onKeyDown}
      class="group/list relative h-full overflow-y-auto overscroll-contain p-1 focus-visible:-outline-offset-2"
    >
      {#each rows as item, i (item.id)}
        {@const selected = picked.includes(item.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <li
          id={`${id}-${item.id}`}
          role="option"
          aria-selected={selected}
          aria-disabled={item.disabled || undefined}
          onclick={() => {
            wanted = i;
            toggle(item);
          }}
          ondblclick={() => !item.disabled && onMove([item.id])}
          class={cn(
            "flex min-h-9 animate-fade-in items-center gap-2.5 rounded-sm px-2 py-1 text-small text-fg transition-colors select-none",
            item.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-muted",
            i === active && "group-focus-visible/list:bg-muted",
          )}
        >
          <span
            aria-hidden="true"
            data-state={selected ? "checked" : "unchecked"}
            class={cn(checkboxVariants({ size: "md" }), "cursor-[inherit]")}
          >
            {#if selected}
              <CheckStrokeIcon class="animate-spring-in" />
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
    {#if rows.length === 0}
      <p class="pointer-events-none absolute inset-0 flex items-center justify-center text-small text-fg-muted">
        {items.length === 0 ? l.empty : l.noMatch}
      </p>
    {/if}
  </div>
</section>
