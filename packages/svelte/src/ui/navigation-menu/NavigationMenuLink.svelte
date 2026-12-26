<script lang="ts">
  import { NavigationMenu as NavPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { itemClass } from "./navigation-menu";

  /** A top-level link (set `active` for the current section) or, inside content, a card link. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<NavPrimitive.LinkProps> = $props();
</script>

<NavPrimitive.Link bind:ref data-slot="navigation-menu-link" class={cn(itemClass, "data-[active]:text-fg", className)} {...rest} />
