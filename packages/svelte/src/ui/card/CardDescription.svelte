<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLParagraphElement>, "p"> = $props();
</script>

<p bind:this={ref} data-slot="card-description" class={cn("text-small text-fg-muted", className)} {...rest}>{@render children?.()}</p>
