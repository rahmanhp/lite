<script lang="ts" generics="Mode extends CalendarMode = 'single'">
  import { CalendarStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { Calendar, type CalendarMode, type DateRange } from "../calendar";
  import { type DatePickerProps, defaultFormat, panelClass, triggerClass } from "./date-picker";

  /** Figma `Web / Date Picker`: a 36px trigger with a calendar icon that opens a calendar; Single or Range. */
  let {
    mode,
    defaultValue,
    value = $bindable(),
    onValueChange,
    placeholder,
    format = defaultFormat,
    disabled = false,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    class: className,
  }: DatePickerProps<Mode> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });

  let open = $state(false);
  const valueId = $props.id();
  const label = $derived.by(() => {
    const now = value as Date | DateRange | undefined;
    if (!now) return "";
    if (now instanceof Date) return format(now);
    if (!now.from) return "";
    return now.to ? `${format(now.from)} – ${format(now.to)}` : format(now.from);
  });
</script>

<PopoverPrimitive.Root bind:open>
  <PopoverPrimitive.Trigger
    data-slot="date-picker"
    aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
    {disabled}
    class={cn(triggerClass, className)}
  >
    <CalendarStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    <!-- The name is the field name plus what is shown, so a spoken "click Due date" still matches. -->
    {#if ariaLabel && !labelledBy}
      <span class="sr-only">{ariaLabel},{" "}</span>
    {/if}
    <span id={valueId} class="truncate">
      {#if label}
        {label}
      {:else}
        <span class="text-fg-muted">{placeholder}</span>
      {/if}
    </span>
  </PopoverPrimitive.Trigger>
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content sideOffset={4} align="start" class={panelClass}>
      <Calendar
        {mode}
        bind:value
        onValueChange={(next) => {
          if (mode !== "range") open = false;
          onValueChange?.(next);
        }}
      />
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
