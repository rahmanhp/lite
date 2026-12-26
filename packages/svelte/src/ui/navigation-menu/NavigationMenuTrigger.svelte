<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { NavigationMenu as NavPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { itemClass } from "./navigation-menu";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<NavPrimitive.TriggerProps> = $props();
</script>

<NavPrimitive.Trigger bind:ref data-slot="navigation-menu-trigger" class={cn(itemClass, "group", className)} {...rest}>
  {@render children?.()}
  <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
</NavPrimitive.Trigger>
