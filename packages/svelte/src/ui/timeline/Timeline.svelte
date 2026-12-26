<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { TimelineProps } from "./timeline";

  /** What happened, in order, along one line: the steps of an order, the history of a company, a schedule. */
  let { ref = $bindable(null), layout = "stacked", class: className, children, ...rest }: WithRef<TimelineProps, "ol"> = $props();
</script>

<div class="@container w-full">
  <ol
    bind:this={ref}
    data-slot="timeline"
    data-layout={layout}
    role="list"
    class={cn("group/timeline flex w-full flex-col text-left", className)}
    {...rest}
  >
    {@render children?.()}
  </ol>
</div>
