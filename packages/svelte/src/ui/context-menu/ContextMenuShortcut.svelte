<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuShortcut } from "../overlay-styles";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span bind:this={ref} aria-hidden="true" class={cn(menuShortcut, className)} {...rest}>{@render children?.()}</span>
