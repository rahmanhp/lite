<script lang="ts">
  import { cn } from "@/lib/cn";
  import SourceIcon from "./SourceIcon.svelte";
  import type { Source } from "./sources";

  let { source, index, newTab, showIndex }: { source: Source; index: number; newTab: string; showIndex: boolean } = $props();

  const address = $derived(source.address ?? source.href?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""));
  const external = $derived(/^https?:/.test(source.href ?? ""));
  const row = "flex items-center gap-3 rounded-md px-2 py-1.5";
</script>

{#snippet content()}
  <SourceIcon {source} {index} class="size-6" />
  <span class="flex min-w-0 flex-1 flex-col gap-0.5">
    <span class="truncate text-small font-medium text-fg">{source.title}</span>
    {#if address}
      <span class="truncate text-caption text-fg-muted">{address}</span>
    {/if}
  </span>
  {#if showIndex}
    <span aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{index + 1}</span>
  {/if}
{/snippet}

{#if !source.href}
  <div class={row}>{@render content()}</div>
{:else}
  <a
    href={source.href}
    target={external ? "_blank" : undefined}
    rel={external ? "noopener" : undefined}
    class={cn(row, "transition-colors hover:bg-muted")}
  >
    {@render content()}{#if external}
      <span class="sr-only">, {newTab}</span>
    {/if}
  </a>
{/if}
