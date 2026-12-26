<script lang="ts">
  import { Toggle as TogglePrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type ToggleProps, toggleVariants } from "./toggle";

  let {
    ref = $bindable(null),
    class: className,
    size,
    defaultPressed = false,
    pressed = $bindable(defaultPressed),
    ...rest
  }: WithRef<ToggleProps> = $props();
</script>

<TogglePrimitive.Root bind:ref bind:pressed data-slot="toggle" class={cn(toggleVariants({ size }), className)} {...rest} />
