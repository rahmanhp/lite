<script lang="ts">
  import { NavigationMenu as NavPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { floatingPanel } from "../overlay-styles";

  /** Figma `Web / Navigation Menu`: 36px top-level items; menus open in a Material/Overlay panel below. */
  let { class: className, children, ...rest }: NavPrimitive.RootProps = $props();
</script>

<NavPrimitive.Root data-slot="navigation-menu" class={cn("relative flex", className)} {...rest}>
  {@render children?.()}
  <div class="absolute top-full left-0 z-50 pt-2">
    <NavPrimitive.Viewport
      class={cn(
        floatingPanel,
        "h-(--bits-navigation-menu-viewport-height) w-(--bits-navigation-menu-viewport-width) overflow-hidden transition-[width,height]",
      )}
    />
  </div>
</NavPrimitive.Root>
