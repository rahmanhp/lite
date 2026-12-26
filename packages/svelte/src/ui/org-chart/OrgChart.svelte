<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Branch from "./Branch.svelte";
  import { LABELS, type OrgChartProps } from "./org-chart";

  /** Who works with whom, from the top down. Each team opens and closes. */
  let {
    ref = $bindable(null),
    root,
    layout = "tree",
    defaultDepth = 2,
    onPersonSelect,
    labels,
    class: className,
    ...rest
  }: WithRef<OrgChartProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={ref}
  data-slot="org-chart"
  role="region"
  aria-label={l.chart}
  tabindex={0}
  class={cn("w-full text-left", layout === "tree" && "flex overflow-x-auto overscroll-x-contain p-1", className)}
  {...rest}
>
  <ul role="list" class={cn(layout === "tree" ? "mx-auto flex w-max" : "flex flex-col")}>
    <Branch person={root} level={1} {layout} depth={defaultDepth} {onPersonSelect} {l} />
  </ul>
</div>
