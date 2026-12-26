<script lang="ts">
  import type { HTMLTableAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Table`: an r8 `line` frame, a 40px `surface` header and 48px rows split by `line`. Scrolls sideways when narrow
   * (`relative` keeps screen-reader-only text inside the scroll area). */
  let {
    ref = $bindable(null),
    class: className,
    containerClassName,
    children,
    ...rest
  }: WithRef<HTMLTableAttributes & { containerClassName?: string }, "table"> = $props();
</script>

<div data-slot="table" class={cn("relative w-full overflow-x-auto rounded-md border border-line", containerClassName)}>
  <table bind:this={ref} class={cn("w-full border-collapse text-small text-fg", className)} {...rest}>
    {@render children?.()}
  </table>
</div>
