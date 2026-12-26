<script lang="ts">
  import { MagnifyingStrokeIcon, PlaceholderStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { EMOJI_GROUPS, type EmojiGroup } from "../emoji-data";
  import { fieldText } from "../input-utils";
  import { COLUMNS, type EmojiPickerProps, ICONS, LABELS } from "./emoji-picker";

  /**
   * Emoji in groups, with a search. The focus stays in the search field while the arrow keys move over the grid and
   * Enter picks, so people can type and choose without a mouse. Put it in a Popover to open it from a button.
   */
  let {
    ref = $bindable(null),
    onSelect,
    groups = EMOJI_GROUPS,
    labels,
    class: className,
    ...rest
  }: WithRef<EmojiPickerProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let list = $state<HTMLDivElement | null>(null);
  let field = $state<HTMLInputElement | null>(null);
  let query = $state("");
  let active = $state(0);
  let group = $state(untrack(() => groups[0]?.id));
  const words = $derived(query.trim().toLowerCase().split(/\s+/).filter(Boolean));
  const found = $derived(
    groups.flatMap((g) => g.emojis).filter(({ name, words: more }) => words.every((word) => `${name} ${more ?? ""}`.includes(word))),
  );
  const shown: EmojiGroup[] = $derived(
    words.length === 0
      ? groups
      : found.length > 0
        ? [{ id: "results", label: l.results, emojis: found.filter((e, i) => found.findIndex((o) => o.emoji === e.emoji) === i) }]
        : [],
  );
  const starts = $derived(shown.map((_, i) => shown.slice(0, i).reduce((sum, g) => sum + g.emojis.length, 0)));
  const flat = $derived(shown.flatMap((g) => g.emojis));
  const current = $derived(flat[Math.min(active, flat.length - 1)]);
  const move = (to: number) => {
    const next = Math.min(flat.length - 1, Math.max(0, to));
    active = next;
    const el = document.getElementById(`${id}-${next}`);
    const box = list;
    if (!el || !box) return;
    // Scroll the grid only, past the sticky heading of the group.
    const top = el.offsetTop - 28;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 4;
  };
  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
    if (event.isComposing || flat.length === 0) return;
    const g = starts.findLastIndex((start) => start <= active);
    const column = (active - starts[g]) % COLUMNS;
    const size = shown[g].emojis.length;
    if (event.key === "Enter") onSelect(current.emoji);
    else if (event.key === "ArrowRight") move(active + 1);
    else if (event.key === "ArrowLeft") move(active - 1);
    else if (event.key === "ArrowDown") {
      const next = active + COLUMNS;
      if (next < starts[g] + size) move(next);
      else if (Math.floor((active - starts[g]) / COLUMNS) < Math.floor((size - 1) / COLUMNS)) move(starts[g] + size - 1);
      else if (shown[g + 1]) move(Math.min(starts[g + 1] + column, starts[g + 1] + shown[g + 1].emojis.length - 1));
    } else if (event.key === "ArrowUp") {
      if (active - COLUMNS >= starts[g]) move(active - COLUMNS);
      else if (g > 0) {
        const last = shown[g - 1].emojis.length - 1;
        move(starts[g - 1] + Math.min(last, last - (last % COLUMNS) + column));
      }
    } else return;
    event.preventDefault();
  };
</script>

<div
  bind:this={ref}
  data-slot="emoji-picker"
  class={cn("flex w-76 flex-col overflow-hidden rounded-lg bg-bg text-fg", className)}
  {...rest}
>
  <div class="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3 text-small">
    <MagnifyingStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    <input
      bind:this={field}
      role="combobox"
      aria-expanded="true"
      aria-autocomplete="list"
      aria-controls={`${id}-list`}
      aria-activedescendant={current ? `${id}-${Math.min(active, flat.length - 1)}` : undefined}
      aria-label={l.search}
      placeholder={l.search}
      autocomplete="off"
      value={query}
      oninput={(event) => {
        query = event.currentTarget.value;
        active = 0;
        if (list) list.scrollTop = 0;
      }}
      onkeydown={onKeyDown}
      class={fieldText}
    />
  </div>
  {#if words.length === 0}
    <div role="group" aria-label={l.groups} class="flex shrink-0 justify-between border-b border-line px-2 py-1">
      {#each groups as g (g.id)}
        {@const GroupIcon = ICONS[g.id] ?? PlaceholderStrokeIcon}
        <button
          type="button"
          aria-label={g.label}
          aria-pressed={g.id === group}
          onclick={() => {
            const heading = document.getElementById(`${id}-${g.id}`)?.parentElement;
            if (heading && list) list.scrollTop = heading.offsetTop;
            group = g.id;
            active = starts[groups.indexOf(g)];
            field?.focus({ preventScroll: true });
          }}
          class={cn(
            "flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors",
            g.id === group ? "bg-primary-subtle text-link" : "text-fg-muted hover:bg-muted hover:text-fg",
          )}
        >
          <GroupIcon aria-hidden="true" class="size-4.5" />
        </button>
      {/each}
    </div>
  {/if}
  <!-- Scrolling with a wheel or a finger moves the marked group along. -->
  <div
    bind:this={list}
    id={`${id}-list`}
    role="listbox"
    aria-label={l.search}
    onscroll={(event) => {
      if (words.length > 0) return;
      const box = event.currentTarget;
      const at = Array.from(box.children).findLastIndex((child) => (child as HTMLElement).offsetTop <= box.scrollTop + 8);
      if (groups[at] && groups[at].id !== group) group = groups[at].id;
    }}
    class={cn("relative h-60 overflow-y-auto overscroll-contain px-2 pb-2", shown.length === 0 && "hidden")}
  >
    {#each shown as g, i (g.id)}
      <div role="group" aria-labelledby={`${id}-${g.id}`}>
        <p id={`${id}-${g.id}`} class="sticky top-0 z-10 flex h-7 items-center bg-bg px-1 text-caption font-medium text-fg-muted">
          {g.label}
        </p>
        <div role="presentation" class="grid grid-cols-8">
          {#each g.emojis as item, j (item.emoji)}
            {@const at = starts[i] + j}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
            <span
              id={`${id}-${at}`}
              role="option"
              aria-selected={at === active}
              aria-label={item.name}
              onpointermove={() => at !== active && (active = at)}
              onclick={() => onSelect(item.emoji)}
              class={cn(
                "flex h-9 cursor-pointer items-center justify-center rounded-md text-h4 leading-none select-none active:scale-90",
                at === active && "bg-muted",
              )}
            >
              {item.emoji}
            </span>
          {/each}
        </div>
      </div>
    {/each}
  </div>
  {#if shown.length === 0}
    <p role="status" class="flex h-60 items-center justify-center text-small text-fg-muted">
      {l.empty}
    </p>
  {/if}
  <div aria-hidden="true" class="flex h-10 shrink-0 items-center gap-2 border-t border-line px-3 text-caption text-fg-muted">
    {#if current}
      <span class="text-h5 leading-none">{current.emoji}</span>
      <span class="truncate first-letter:uppercase">{current.name}</span>
    {:else}
      {l.hint}
    {/if}
  </div>
</div>
