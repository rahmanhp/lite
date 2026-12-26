<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { buttonGroupItemVariants, SizeContext } from "./button-group";

  let { ref = $bindable(null), class: className, type = "button", children, ...rest }: WithRef<HTMLButtonAttributes, "button"> = $props();

  const size = SizeContext.get();
</script>

<button bind:this={ref} data-slot="button-group-item" {type} class={cn(buttonGroupItemVariants({ size: size() }), className)} {...rest}>
  {@render children?.()}
</button>
