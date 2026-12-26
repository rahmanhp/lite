<script lang="ts">
  import { CaretUpDownStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { countryNames, flagOf } from "../countries";
  import { fieldSizes } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import { type CountryPickerProps, LABELS } from "./country-picker";
  import CountryList from "./CountryList.svelte";

  /** A country with its flag, chosen from a list that filters as people type. Names come in any language you ask for. */
  let {
    ref = $bindable(null),
    defaultValue = "",
    onValueChange,
    countries,
    suggested,
    dial,
    locale = "en",
    size = "md",
    labels,
    name,
    class: className,
    "aria-label": ariaLabel,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<CountryPickerProps> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  let open = $state(false);
</script>

<PopoverPrimitive.Root bind:open>
  <PopoverPrimitive.Trigger
    bind:ref
    data-slot="country-picker"
    class={cn(
      "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link",
      fieldSizes[size],
      className,
    )}
    {...rest as object}
  >
    {#if ariaLabel}
      <span class="sr-only">{ariaLabel},{" "}</span>
    {/if}
    {#if value}
      <span aria-hidden="true">{flagOf(value)}</span>
      <!-- Browsers and Node can know a country under a slightly different name. -->
      <span class="min-w-0 flex-1 truncate">
        {countryNames(locale)(value)}
      </span>
    {:else}
      <span class="min-w-0 flex-1 truncate text-fg-muted">
        {l.placeholder}
      </span>
    {/if}
    <CaretUpDownStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
  </PopoverPrimitive.Trigger>
  {#if name}
    <input type="hidden" {name} {value} />
  {/if}
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      aria-label={l.search}
      align="start"
      sideOffset={4}
      collisionPadding={16}
      class={cn(floatingPanel, "w-(--bits-popover-anchor-width) min-w-64 overflow-hidden rounded-md")}
    >
      <CountryList
        {value}
        onPick={(code) => {
          setValue(code);
          open = false;
        }}
        {countries}
        {suggested}
        {dial}
        {locale}
        labels={l}
      />
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
