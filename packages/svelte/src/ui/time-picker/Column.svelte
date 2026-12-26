<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { ColumnProps } from "./time-picker";

  /** One scrolling column of the panel. Tab reaches it once; the arrow keys choose. */
  let { label, options, value, onPick }: ColumnProps = $props();

  const id = $props.id();
  let list = $state<HTMLUListElement | null>(null);
  const at = $derived(options.findIndex((option) => option.value === value));
  $effect(() => {
    const el = list;
    const row = el?.children[at] as HTMLElement | undefined;
    // Only the column scrolls, never the page behind it.
    if (el && row) el.scrollTop = row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
  });
</script>

<ul
  bind:this={list}
  role="listbox"
  tabindex={0}
  aria-label={label}
  aria-activedescendant={at < 0 ? undefined : `${id}-${at}`}
  onkeydown={(event) => {
    const last = options.length - 1;
    const next = { ArrowDown: at < last ? at + 1 : 0, ArrowUp: at > 0 ? at - 1 : last, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onPick(options[next].value);
  }}
  class="relative h-48 w-14 overflow-y-auto overscroll-contain rounded-sm p-1 [scrollbar-width:none] focus-visible:-outline-offset-2"
>
  {#each options as option, i (option.value)}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <li
      id={`${id}-${i}`}
      role="option"
      aria-selected={i === at}
      onclick={() => onPick(option.value)}
      class={cn(
        "flex h-8 cursor-pointer items-center justify-center rounded-sm text-small tabular-nums transition-colors select-none",
        i === at ? "bg-primary text-primary-fg" : "text-fg hover:bg-muted",
      )}
    >
      {option.text}
    </li>
  {/each}
</ul>
