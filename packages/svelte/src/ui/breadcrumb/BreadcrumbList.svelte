<script lang="ts">
  import type { HTMLOlAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLOlAttributes, "ol"> = $props();
</script>

<ol
  bind:this={ref}
  data-slot="breadcrumb-list"
  class={cn("flex flex-wrap items-center gap-1.5 text-small text-fg-muted", className)}
  {...rest}
>
  {@render children?.()}
</ol>
