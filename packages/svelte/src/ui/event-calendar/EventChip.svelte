<script lang="ts">
  import type { Snippet } from "svelte";
  import { cn } from "@/lib/cn";
  import { toneSoft } from "../data-utils";
  import { type Placed, type Shared, when } from "./event-calendar";

  let {
    event,
    shared,
    class: className,
    style,
    children,
  }: { event: Placed; shared: Shared; class?: string; style?: string; children?: Snippet } = $props();

  const { onEventSelect } = $derived(shared);
  const Comp = $derived(onEventSelect ? "button" : "div");
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svelte:element
  this={Comp}
  type={onEventSelect ? "button" : undefined}
  onclick={onEventSelect && (() => onEventSelect(event))}
  title={event.title}
  {style}
  class={cn(
    "rounded-sm text-left text-caption",
    onEventSelect && "cursor-pointer transition-[filter] hover:brightness-95 dark:hover:brightness-125",
    toneSoft[event.tone ?? "blue"],
    className,
  )}
>
  {#if children}
    {@render children?.()}
  {:else}
    <span class="truncate font-medium">{event.title}</span>
    <span class="sr-only">, {when(event, shared)}</span>
  {/if}
</svelte:element>
