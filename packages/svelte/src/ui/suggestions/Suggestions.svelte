<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LayoutContext, type SuggestionsProps } from "./suggestions";

  /** Figma `Web / Suggestions`: prompts to start with or to go on with. They arrive one by one. */
  let { ref = $bindable(null), layout = "row", class: className, children, ...rest }: WithRef<SuggestionsProps, "ul"> = $props();

  LayoutContext.set(() => layout);
</script>

<ul
  bind:this={ref}
  data-slot="suggestions"
  role="list"
  class={cn(
    "w-full *:animate-suggestion-in *:nth-2:[animation-delay:60ms] *:nth-3:[animation-delay:120ms] *:nth-4:[animation-delay:180ms] motion-reduce:*:animate-none",
    layout === "row" ? "flex flex-wrap gap-2" : "flex flex-col divide-y divide-line",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</ul>
