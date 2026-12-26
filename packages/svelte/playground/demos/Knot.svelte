<script lang="ts">
  import type { Snippet } from "svelte";
  import { cn } from "@/lib/cn";

  let {
    ref = $bindable(null),
    label,
    large,
    children,
  }: { ref?: HTMLDivElement | null; label: string; large?: boolean; children: Snippet } = $props();
</script>

<div
  bind:this={ref}
  role="img"
  aria-label={label}
  class={cn(
    "relative z-10 flex items-center justify-center border border-line bg-bg text-fg shadow-sm",
    large ? "size-16 rounded-xl text-h5 [&_svg]:size-7" : "size-12 rounded-full [&_svg]:size-5",
  )}
>
  {@render children?.()}
</div>
