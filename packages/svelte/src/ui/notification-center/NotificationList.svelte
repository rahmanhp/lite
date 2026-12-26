<script lang="ts">
  import { BellStrokeIcon, CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
  import { LABELS, type NotificationListProps } from "./notification-center";

  /** The list itself, for a page or a panel of your own. */
  let {
    ref = $bindable(null),
    items,
    onSelect,
    onMarkAllRead,
    footer,
    labels,
    class: className,
    ...rest
  }: WithRef<NotificationListProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let filter = $state("all");
  const count = $derived(items.filter((item) => item.unread).length);
  const shown = $derived(filter === "all" ? items : items.filter((item) => item.unread));
</script>

<div bind:this={ref} data-slot="notification-list" class={cn("flex min-h-0 w-full flex-col text-left", className)} {...rest}>
  <div class="flex flex-col gap-3 border-b border-line p-4">
    <div class="flex min-h-8 items-center justify-between gap-2">
      <p class="text-body font-medium text-fg">{l.title}</p>
      {#if onMarkAllRead && count > 0}
        <button
          type="button"
          onclick={onMarkAllRead}
          class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-caption font-medium text-link transition-colors hover:bg-muted"
        >
          <CheckStrokeIcon aria-hidden="true" class="size-3.5" />
          {l.markAll}
        </button>
      {/if}
    </div>
    <ToggleGroup
      type="single"
      size="sm"
      aria-label={l.filter}
      value={filter}
      onValueChange={(next) => next && (filter = next)}
      class="flex w-full"
    >
      <ToggleGroupItem value="all" class="flex-1">
        {l.all}
      </ToggleGroupItem>
      <ToggleGroupItem value="unread" class="flex-1">
        {l.onlyUnread}
        {#if count > 0}
          <span class="text-caption text-fg-muted tabular-nums">{count}</span>
        {/if}
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
  {#if shown.length === 0}
    <div class="flex flex-col items-center gap-1 px-6 py-10 text-center">
      <span aria-hidden="true" class="mb-2 flex size-10 items-center justify-center rounded-full bg-muted text-fg-muted">
        {#if items.length > 0}
          <CheckStrokeIcon class="size-5" />
        {:else}
          <BellStrokeIcon class="size-5" />
        {/if}
      </span>
      <p class="text-small font-medium text-fg">{items.length > 0 ? l.caughtUp : l.empty}</p>
      <p class="text-caption text-fg-muted">{items.length > 0 ? l.caughtUpText : l.emptyText}</p>
    </div>
  {:else}
    <ul class="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
      {#each shown as item (item.id)}
        {#snippet text()}
          <span class="text-small text-fg">
            {#if item.unread}
              <span class="sr-only">{l.isUnread}:{" "}</span>
            {/if}<span class={cn(item.unread && "font-medium")}><Render node={item.title} /></span>
          </span>
          {#if item.description}
            <span class="line-clamp-2 text-caption text-fg-muted"><Render node={item.description} /></span>
          {/if}
          {#if item.time}
            <span class="text-caption text-fg-muted">{item.time}</span>
          {/if}
        {/snippet}
        <li class="relative flex gap-3 px-4 py-3 transition-colors has-[[data-notification]:hover]:bg-surface">
          {#if item.media}
            <span aria-hidden="true" class="shrink-0"><Render node={item.media} /></span>
          {/if}
          <div class="flex min-w-0 flex-1 flex-col items-start gap-2">
            {#if onSelect}
              <!-- The whole row is the target; buttons in `actions` lie above it. -->
              <button
                type="button"
                data-notification=""
                onclick={() => onSelect(item.id)}
                class="flex w-full cursor-pointer flex-col gap-0.5 text-left outline-none after:absolute after:inset-0 focus-visible:after:rounded-sm focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
              >
                {@render text()}
              </button>
            {:else}
              <div class="flex w-full flex-col gap-0.5">
                {@render text()}
              </div>
            {/if}
            {#if item.actions}
              <div class="relative z-10 flex flex-wrap gap-2">
                <Render node={item.actions} />
              </div>
            {/if}
          </div>
          <span aria-hidden="true" class={cn("mt-1.5 size-2 shrink-0 rounded-full", item.unread && "bg-primary")}></span>
        </li>
      {/each}
    </ul>
  {/if}
  {#if footer}
    <div class="flex justify-center border-t border-line p-2">
      <Render node={footer} />
    </div>
  {/if}
</div>
