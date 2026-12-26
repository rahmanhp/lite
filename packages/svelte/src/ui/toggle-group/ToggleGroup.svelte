<script lang="ts" generics="T extends string = string">
  import { ToggleGroup as ToggleGroupPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { SizeContext, type ToggleGroupProps, toggleGroupVariants } from "./toggle-group";

  let {
    ref = $bindable(null),
    class: className,
    size = "md",
    type,
    defaultValue,
    value = $bindable(),
    onValueChange,
    ...rest
  }: WithRef<ToggleGroupProps<T>> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });

  SizeContext.set(() => size);

  // The value is one string or a list of them, which goes with `type`.
  const root = $derived(rest as object);

  // Bits UI moves with the arrows of one axis. A group may wrap, so without an `orientation` up and down move too: they
  // are passed on as the arrows it knows.
  const onkeydown: typeof rest.onkeydown = (event) => {
    rest.onkeydown?.(event);
    const back = event.key === "ArrowUp";
    if (rest.orientation || event.defaultPrevented || (!back && event.key !== "ArrowDown")) return;
    const item = event.target as HTMLElement;
    const key = back === (getComputedStyle(item).direction === "rtl") ? "ArrowRight" : "ArrowLeft";
    event.preventDefault();
    item.dispatchEvent(new KeyboardEvent("keydown", { key, code: key, bubbles: true, cancelable: true }));
  };
</script>

<ToggleGroupPrimitive.Root
  bind:ref
  type={type as "single"}
  data-slot="toggle-group"
  class={cn(toggleGroupVariants({ size }), className)}
  bind:value={
    () => (value ?? (type === "multiple" ? [] : "")) as string,
    (next) => {
      value = next as typeof value;
      (onValueChange as ((next: string | string[]) => void) | undefined)?.(next);
    }
  }
  {...root}
  {onkeydown}
/>
