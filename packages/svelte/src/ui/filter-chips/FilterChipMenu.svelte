<script lang="ts">
  import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { DropdownMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItem, menuItemDisabled, menuPanel } from "../overlay-styles";
  import { chip, type FilterChipMenuProps } from "./filter-chips";

  /** One filter with several values in a menu. The chip shows the value, or how many are on. */
  let {
    ref = $bindable(null),
    label,
    options,
    defaultValue = [],
    onValueChange,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<FilterChipMenuProps> = $props();

  const setValue = (next: string[]) => {
    value = next;
    onValueChange?.(next);
  };
  const on = $derived(options.filter((option) => value.includes(option.value)));
</script>

<MenuPrimitive.Root>
  <MenuPrimitive.Trigger
    bind:ref
    data-slot="filter-chip-menu"
    class={cn(chip(on.length > 0), "gap-1.5 pr-2.5 data-[state=open]:border-link", className)}
    {...rest as object}
  >
    {label}
    {#if on.length > 0}
      <span class="max-w-40 truncate font-regular">{on.length === 1 ? on[0].label : on.length}</span>
    {/if}
    <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5!" />
  </MenuPrimitive.Trigger>
  <MenuPrimitive.Portal>
    <MenuPrimitive.Content align="start" sideOffset={4} collisionPadding={16} class={menuPanel}>
      {#each options as option (option.value)}
        <!-- The menu stays open, so people can choose more than one. -->
        <MenuPrimitive.CheckboxItem
          checked={value.includes(option.value)}
          closeOnSelect={false}
          onCheckedChange={(checked) =>
            setValue(
              options.map((other) => other.value).filter((other) => (other === option.value ? checked === true : value.includes(other))),
            )}
          class={cn(menuItem, menuItemDisabled, "pr-8")}
        >
          {option.label}
          {#if value.includes(option.value)}
            <span class="absolute right-2 flex"><CheckStrokeIcon aria-hidden="true" class="text-fg!" /></span>
          {/if}
        </MenuPrimitive.CheckboxItem>
      {/each}
    </MenuPrimitive.Content>
  </MenuPrimitive.Portal>
</MenuPrimitive.Root>
