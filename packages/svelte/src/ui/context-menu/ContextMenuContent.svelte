<script lang="ts">
  import { ContextMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuPanel } from "../overlay-styles";

  /** Figma `Web / Context Menu`: the Dropdown Menu panel, opened with right-click or a long press. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<MenuPrimitive.ContentProps> = $props();
</script>

<MenuPrimitive.Portal>
  <MenuPrimitive.Content bind:ref data-slot="context-menu-content" class={cn(menuPanel, "min-w-60", className)} {...rest} />
</MenuPrimitive.Portal>
