<script lang="ts">
  import type { HTMLLiAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLLiAttributes, "li"> = $props();
</script>

<li bind:this={ref} data-slot="breadcrumb-item" class={cn("inline-flex items-center gap-1.5", className)} {...rest}>
  {@render children?.()}
</li>
