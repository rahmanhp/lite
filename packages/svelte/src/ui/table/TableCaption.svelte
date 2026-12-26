<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...rest
  }: WithRef<HTMLAttributes<HTMLTableCaptionElement>, "caption"> = $props();
</script>

<caption
  bind:this={ref}
  data-slot="table-caption"
  class={cn("caption-bottom py-3 text-caption text-fg-muted", className)}
  {...rest as object}
>
  {@render children?.()}
</caption>
