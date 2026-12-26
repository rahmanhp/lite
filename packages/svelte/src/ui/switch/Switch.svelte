<script lang="ts">
  import { Switch as SwitchPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type SwitchProps, switchVariants, THUMB } from "./switch";

  let {
    ref = $bindable(null),
    class: className,
    size,
    defaultChecked = false,
    checked = $bindable(defaultChecked),
    ...rest
  }: WithRef<SwitchProps> = $props();
</script>

<SwitchPrimitive.Root bind:ref bind:checked data-slot="switch" class={cn(switchVariants({ size }), className)} {...rest}>
  <SwitchPrimitive.Thumb
    class={cn("pointer-events-none block rounded-full bg-primary-fg shadow-sm transition-transform", THUMB[size ?? "md"])}
  />
</SwitchPrimitive.Root>
