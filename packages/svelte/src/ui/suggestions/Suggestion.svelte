<script lang="ts">
  import { ArrowRightStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LayoutContext, type SuggestionProps } from "./suggestions";

  let {
    ref = $bindable(null),
    onSelect,
    onclick,
    value,
    class: className,
    children,
    ...rest
  }: WithRef<SuggestionProps, "button"> = $props();

  const layout = LayoutContext.get();
  const list = $derived(layout() === "list");
</script>

<li class={cn("min-w-0", !list && "max-w-full")}>
  <button
    bind:this={ref}
    type="button"
    data-slot="suggestion"
    onclick={(event) => {
      onclick?.(event);
      if (!event.defaultPrevented) onSelect?.(value ?? event.currentTarget.textContent?.trim() ?? "");
    }}
    class={cn(
      "flex cursor-pointer items-center text-left text-small text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50",
      list ? "min-h-10 w-full gap-3 px-1 py-2" : "min-h-8 max-w-full rounded-full border border-line px-3 py-1",
      className,
    )}
    {...rest}
  >
    {#if list}
      <ArrowRightStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    {/if}
    {@render children?.()}
  </button>
</li>
