<script lang="ts">
  import { DropdownMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuPanel } from "../overlay-styles";

  /** Figma `Web / Dropdown Menu`: Material/Overlay panel of `Web / Menu Item` rows. */
  let { ref = $bindable(null), class: className, sideOffset = 4, align = "start", ...rest }: WithRef<MenuPrimitive.ContentProps> = $props();
</script>

<MenuPrimitive.Portal>
  <MenuPrimitive.Content bind:ref data-slot="dropdown-menu-content" {sideOffset} {align} class={cn(menuPanel, className)} {...rest} />
</MenuPrimitive.Portal>
