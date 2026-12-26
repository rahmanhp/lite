<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type ButtonGroupProps, buttonGroupVariants, SizeContext } from "./button-group";

  /** A row of related actions. Give it an `aria-label`; mark the active item with `aria-pressed`. */
  let { ref = $bindable(null), class: className, size = "md", children, ...rest }: WithRef<ButtonGroupProps, "div"> = $props();

  SizeContext.set(() => size);
</script>

<div bind:this={ref} role="group" data-slot="button-group" class={cn(buttonGroupVariants({ size }), className)} {...rest}>
  {@render children?.()}
</div>
