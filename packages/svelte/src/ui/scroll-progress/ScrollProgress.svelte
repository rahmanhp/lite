<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LABELS, type ScrollProgressProps } from "./scroll-progress";
  import { useScrollProgress } from "./use-scroll-progress.svelte";

  /** A thin line that grows while people read. It sticks to the top; use `class` for another place. */
  let { ref = $bindable(null), target, labels, class: className, ...rest }: WithRef<ScrollProgressProps, "div"> = $props();

  const progress = useScrollProgress(() => target);
</script>

<div
  bind:this={ref}
  data-slot="scroll-progress"
  role="progressbar"
  aria-label={labels?.progress ?? LABELS.progress}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(progress.current * 100)}
  class={cn("sticky top-0 z-40 h-0.75 w-full overflow-hidden", className)}
  {...rest}
>
  <div class="h-full origin-left bg-primary" style:transform={`scaleX(${progress.current})`}></div>
</div>
