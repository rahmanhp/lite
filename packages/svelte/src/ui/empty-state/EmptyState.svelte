<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Empty State`: First use or No results; icon, title, description and one action, centered. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="empty-state"
  class={cn("flex flex-col items-center gap-3 rounded-lg border border-line px-6 py-10 text-center [&>[data-slot=button]]:mt-1", className)}
  {...rest}
>
  {@render children?.()}
</div>
