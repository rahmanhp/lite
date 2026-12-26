<script lang="ts">
  import { CaretRightStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { fill } from "../input-utils";
  import { isBranch, type Labels } from "./json-viewer";
  import Self from "./Node.svelte";
  import Leaf from "./Leaf.svelte";

  let {
    name,
    value,
    level,
    open: openTo,
    pageSize,
    l,
  }: { name?: string; value: unknown; level: number; open: number; pageSize: number; l: Labels } = $props();

  let open = $state(untrack(() => level < openTo));
  let shown = $state(untrack(() => pageSize));
  const list = $derived(Array.isArray(value));
  const entries: [string, unknown][] = $derived(
    Array.isArray(value) ? value.map((item, i) => [String(i), item]) : Object.entries(value as object),
  );
  const count = $derived(entries.length);
  const size = $derived(fill(list ? (count === 1 ? l.oneItem : l.items) : count === 1 ? l.oneKey : l.keys, { count }));
  const [start, end] = $derived(list ? "[]" : "{}");
</script>

{#snippet key()}
  {#if name !== undefined}
    <span class="text-fg">{name}</span><span class="text-fg-muted">:{" "}</span>
  {/if}
{/snippet}

{#if !isBranch(value)}
  <li class="py-px pl-5 whitespace-pre">{@render key()}<Leaf {value} /></li>
{:else}
  {#if count === 0}
    <li class="py-px pl-5 whitespace-pre">{@render key()}<span class="text-fg-muted">{start}{end}</span></li>
  {:else}
    <li>
      <button
        type="button"
        aria-expanded={open}
        onclick={() => (open = !open)}
        class="flex cursor-pointer items-center rounded-sm py-px pr-1.5 whitespace-pre transition-colors hover:bg-muted"
      >
        <span class="flex w-5 shrink-0 justify-center">
          <CaretRightStrokeIcon aria-hidden="true" class={cn("size-3 text-fg-muted transition-transform", open && "rotate-90")} />
        </span>
        <span>
          {@render key()}<span class="text-fg-muted">
            {start}{open ? "" : `…${end}`}{" "}<span class="text-caption">{size}</span>
          </span>
        </span>
      </button>{#if open}
        <ul role="list" class="ml-2.5 border-l border-line pl-2">
          {#each entries.slice(0, shown) as [child, item] (child)}
            <Self name={child} value={item} level={level + 1} open={openTo} {pageSize} {l} />
          {/each}
          {#if count > shown}
            <li class="py-px pl-5">
              <button
                type="button"
                onclick={() => (shown = shown + pageSize)}
                class="cursor-pointer rounded-sm font-sans text-caption font-medium text-link hover:underline"
              >
                {fill(l.more, { count: Math.min(pageSize, count - shown) })}
              </button>
            </li>
          {/if}
        </ul>
        <span aria-hidden="true" class="block pl-5 text-fg-muted">{end}</span>
      {/if}
    </li>
  {/if}
{/if}
