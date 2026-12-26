<script lang="ts">
  import { ContextMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItem, menuItemDanger, menuItemDisabled } from "../overlay-styles";
  import type { ContextMenuItemProps } from "./context-menu";

  let { ref = $bindable(null), class: className, tone = "default", ...rest }: WithRef<ContextMenuItemProps> = $props();
</script>

<MenuPrimitive.Item
  bind:ref
  data-slot="context-menu-item"
  class={cn(menuItem, menuItemDisabled, tone === "danger" && menuItemDanger, className)}
  {...rest}
/>
