<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span
  bind:this={ref}
  aria-hidden="true"
  class={cn("inline-flex size-8 items-center justify-center text-small font-semibold text-fg-muted", className)}
  {...rest}
>
  …
</span>
