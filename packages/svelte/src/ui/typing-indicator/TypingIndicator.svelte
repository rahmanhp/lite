<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { TypingIndicatorProps } from "./typing-indicator";

  /**
   * Figma `Web / Typing Indicator`: three dots in a message-shaped bubble (36px, radius xl, `muted`), with an optional
   * label. It fades in after 300ms, so a fast reply never makes it flash.
   */
  let {
    ref = $bindable(null),
    label,
    "aria-label": name = "Typing",
    class: className,
    ...rest
  }: WithRef<TypingIndicatorProps, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="typing-indicator"
  role="status"
  class={cn(
    "inline-flex h-9 w-fit animate-typing-in items-center gap-2.5 rounded-xl bg-muted px-3 text-small text-fg-muted motion-reduce:animate-none",
    className,
  )}
  {...rest}
>
  <span aria-hidden="true" class="flex items-center gap-1">
    {#each ["", "[animation-delay:150ms]", "[animation-delay:300ms]"] as delay (delay)}
      <span class={cn("size-1.5 animate-typing-dot rounded-full bg-fg-muted motion-reduce:animate-none", delay)}></span>
    {/each}
  </span>
  {#if label}
    <span>{label}</span>
  {:else}
    <span class="sr-only">{name}</span>
  {/if}
</div>
