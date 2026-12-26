<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** One fact in `meta`: an icon with a short text. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span bind:this={ref} data-slot="page-header-meta" class={cn("inline-flex items-center gap-1.5", className)} {...rest}>
  {@render children?.()}
</span>
