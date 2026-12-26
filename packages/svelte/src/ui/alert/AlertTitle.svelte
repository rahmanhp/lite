<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLParagraphElement>, "p"> = $props();
</script>

<p bind:this={ref} data-slot="alert-title" class={cn("text-small font-semibold text-fg", className)} {...rest}>{@render children?.()}</p>
