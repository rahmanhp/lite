<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Cards of different sizes that fit together. One column on a phone, then two, then three, by the space it gets. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div class="@container w-full">
  <div
    bind:this={ref}
    data-slot="bento-grid"
    class={cn("grid auto-rows-[minmax(14rem,auto)] grid-flow-row-dense grid-cols-1 gap-4 @sm:grid-cols-2 @md:grid-cols-3", className)}
    {...rest}
  >
    {@render children?.()}
  </div>
</div>
