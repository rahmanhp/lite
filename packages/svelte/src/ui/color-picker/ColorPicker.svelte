<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import { fieldSizes } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import { type ColorPickerProps, LABELS } from "./color-picker";
  import ColorPanel from "./ColorPanel.svelte";

  /** A color, shown as a swatch with its hex code. It opens a panel with an area, a hue slider, a hex field and presets. */
  let {
    ref = $bindable(null),
    defaultValue = "",
    onValueChange,
    presets,
    labels,
    size = "md",
    name,
    class: className,
    "aria-label": ariaLabel,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<ColorPickerProps> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
</script>

<PopoverPrimitive.Root>
  <PopoverPrimitive.Trigger
    bind:ref
    data-slot="color-picker"
    class={cn(
      "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-2.5 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link",
      fieldSizes[size],
      className,
    )}
    {...rest as object}
  >
    <span
      aria-hidden="true"
      style={value ? css({ backgroundColor: value }) : undefined}
      class={cn("size-5 shrink-0 rounded-sm border border-fg/15", !value && "bg-muted")}
    ></span>
    {#if ariaLabel}
      <span class="sr-only">{ariaLabel},{" "}</span>
    {/if}
    <span class={cn("min-w-0 flex-1 truncate", value ? "font-mono" : "text-fg-muted")}>
      {value ? value.toUpperCase() : l.placeholder}
    </span>
    <ChevronDownStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
  </PopoverPrimitive.Trigger>
  {#if name}
    <input type="hidden" {name} {value} />
  {/if}
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content aria-label={l.panel} align="start" sideOffset={4} collisionPadding={16} class={cn(floatingPanel, "p-3")}>
      <ColorPanel value={value || "#1955ff"} onValueChange={setValue} {presets} {labels} />
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
