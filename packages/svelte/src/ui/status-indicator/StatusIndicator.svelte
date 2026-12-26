<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { SIZES, type StatusIndicatorProps, TONES } from "./status-indicator";

  /**
   * A dot with a word: is it online, does it work, is it live. The neutral dot is an open ring, so "off" does not
   * depend on its color.
   */
  let {
    ref = $bindable(null),
    tone = "neutral",
    hideLabel = false,
    pulse = false,
    size = "md",
    class: className,
    children,
    ...rest
  }: WithRef<StatusIndicatorProps, "span"> = $props();

  const [text, dot] = $derived(SIZES[size]);
</script>

<span
  bind:this={ref}
  data-slot="status-indicator"
  data-tone={tone}
  class={cn("inline-flex items-center font-medium text-fg", text, className)}
  {...rest}
>
  <span aria-hidden="true" class={cn("relative flex shrink-0 rounded-full", dot, TONES[tone])}>
    {#if pulse}
      <span class="absolute inset-0 animate-ping rounded-full bg-current opacity-60"></span>
    {/if}
    <span class={cn("relative size-full rounded-full", tone === "neutral" ? "border-[1.5px] border-current" : "bg-current")}></span>
  </span>
  <span class={cn(hideLabel && "sr-only")}>{@render children?.()}</span>
</span>
