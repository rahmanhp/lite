<script lang="ts">
  import { Slider as SliderPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { SliderProps } from "./slider";

  /** Figma `Web / Slider`: 4px `muted` track, `primary` range, 16px thumbs with a 2px `link` ring; Single or Range. */
  let {
    ref = $bindable(null),
    class: className,
    thumbLabels,
    defaultValue,
    value = $bindable(),
    onValueChange,
    min = 0,
    ...rest
  }: WithRef<SliderProps> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });

  const values = $derived(value ?? [min]);
</script>

<SliderPrimitive.Root
  bind:ref
  type="multiple"
  data-slot="slider"
  bind:value={
    () => values,
    (next) => {
      value = next;
      onValueChange?.(next);
    }
  }
  {min}
  class={cn(
    "relative flex h-5 w-full touch-none items-center select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    className,
  )}
  {...rest}
>
  <span class="relative h-1 grow overflow-hidden rounded-full bg-muted">
    <SliderPrimitive.Range class="absolute h-full rounded-full bg-primary" />
  </span>
  {#each values, i}
    <SliderPrimitive.Thumb
      index={i}
      aria-label={thumbLabels[i]}
      class="block size-4 cursor-grab rounded-full border-2 border-link bg-bg transition-shadow focus-visible:ring-6 focus-visible:ring-ring/25 focus-visible:outline-none active:cursor-grabbing"
    />
  {/each}
</SliderPrimitive.Root>
