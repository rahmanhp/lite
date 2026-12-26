<script lang="ts">
  import { DropdownMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItem, menuItemDanger, menuItemDisabled } from "../overlay-styles";
  import type { DropdownMenuItemProps } from "./dropdown-menu";

  let {
    ref = $bindable(null),
    class: className,
    tone = "default",
    role,
    child: own,
    children,
    ...rest
  }: WithRef<DropdownMenuItemProps> = $props();
</script>

<MenuPrimitive.Item
  bind:ref
  data-slot="dropdown-menu-item"
  class={cn(menuItem, menuItemDisabled, tone === "danger" && menuItemDanger, className)}
  {...rest}
>
  {#snippet child({ props })}
    <!-- Bits UI gives every item the same role; an item that is one of a set of choices has its own. -->
    {@const item = role ? { ...props, role } : props}
    {#if own}
      {@render own({ props: item })}
    {:else}
      <div {...item}>{@render children?.()}</div>
    {/if}
  {/snippet}
</MenuPrimitive.Item>
