<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { chip, type FilterChipProps } from "./filter-chips";

  /** One filter that is on or off. The check slides in, so on and off differ by more than color. */
  let {
    ref = $bindable(null),
    defaultPressed = false,
    onPressedChange,
    count,
    icon,
    class: className,
    onclick,
    pressed = $bindable(defaultPressed),
    children,
    ...rest
  }: WithRef<FilterChipProps, "button"> = $props();

  const setPressed = (next: boolean) => {
    pressed = next;
    onPressedChange?.(next);
  };
</script>

<button
  bind:this={ref}
  type="button"
  data-slot="filter-chip"
  aria-pressed={pressed}
  onclick={(event) => {
    onclick?.(event);
    if (!event.defaultPrevented) setPressed(!pressed);
  }}
  class={cn(chip(pressed), className)}
  {...rest}
>
  <span
    aria-hidden="true"
    class={cn(
      "flex overflow-hidden transition-[width,margin] duration-(--duration-spring-snappy) ease-spring-snappy",
      pressed || icon ? "mr-1.5 -ml-0.5 w-4" : "w-0",
    )}
  >
    {#if pressed}
      <CheckStrokeIcon class="animate-spring-in" />
    {:else}
      <Render node={icon} />
    {/if}
  </span>{@render children?.()}{#if count !== undefined}
    <span class={cn("ml-1.5 font-regular tabular-nums", !pressed && "text-fg-muted")}>{count}</span>
  {/if}
</button>
