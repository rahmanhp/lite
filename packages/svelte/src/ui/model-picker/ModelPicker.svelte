<script lang="ts">
  import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { DropdownMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItemDisabled, menuPanel } from "../overlay-styles";
  import { LABELS, type ModelPickerProps } from "./model-picker";

  /**
   * Figma `Web / Model Picker`: a 32px ghost trigger with the model in use, and a 280px menu where each option has a
   * name and a line on what it is good at. A single choice list: arrows move, Enter chooses, Escape closes.
   */
  let {
    ref = $bindable(null),
    models,
    onValueChange,
    labels,
    class: className,
    value = $bindable(),
    ...rest
  }: WithRef<ModelPickerProps, "button"> = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const current = $derived(models.find((model) => model.id === value));
</script>

<MenuPrimitive.Root>
  <MenuPrimitive.Trigger>
    {#snippet child({ props })}
      <button
        {...props}
        bind:this={ref}
        type="button"
        data-slot="model-picker"
        aria-label={current ? `${l.model}, ${current.name}` : l.model}
        class={cn(
          "inline-flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-small font-medium text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-muted",
          className,
        )}
        {...rest}
      >
        <span class="truncate">{current?.name ?? l.model}</span>
        <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5 shrink-0 text-fg-muted" />
      </button>
    {/snippet}
  </MenuPrimitive.Trigger>
  <MenuPrimitive.Portal>
    <MenuPrimitive.Content
      data-slot="model-picker-menu"
      align="start"
      sideOffset={8}
      collisionPadding={16}
      class={cn(menuPanel, "w-70 rounded-lg p-2")}
    >
      <MenuPrimitive.RadioGroup {value} onValueChange={setValue} aria-label={l.model}>
        {#each models as model (model.id)}
          <MenuPrimitive.RadioItem
            value={model.id}
            disabled={model.disabled}
            class={cn(
              "mb-0.5 flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 outline-none select-none last:mb-0 data-[highlighted]:bg-muted data-[state=checked]:bg-muted",
              menuItemDisabled,
            )}
          >
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-small font-medium text-fg">{model.name}</span>
              {#if model.description}
                <span class="text-caption text-fg-muted">{model.description}</span>
              {/if}
            </span>
            {#if model.id === value}
              <span><CheckStrokeIcon aria-hidden="true" class="size-4 text-link" /></span>
            {/if}
          </MenuPrimitive.RadioItem>
        {/each}
      </MenuPrimitive.RadioGroup>
    </MenuPrimitive.Content>
  </MenuPrimitive.Portal>
</MenuPrimitive.Root>
