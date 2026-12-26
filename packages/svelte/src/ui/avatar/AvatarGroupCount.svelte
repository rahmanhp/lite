<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** The "+3" bubble at the end of a group. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span
  bind:this={ref}
  data-slot="avatar-group-count"
  class={cn(
    "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-caption font-semibold text-fg-muted",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</span>
