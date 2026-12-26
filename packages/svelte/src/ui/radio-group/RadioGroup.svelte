<script lang="ts" generics="T extends string = string">
  import { RadioGroup as RadioGroupPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { RadioGroupProps } from "./radio-group";

  let {
    ref = $bindable(null),
    class: className,
    defaultValue,
    value = $bindable(),
    onValueChange,
    ...rest
  }: WithRef<RadioGroupProps<T>> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });
</script>

<RadioGroupPrimitive.Root
  bind:ref
  data-slot="radio-group"
  bind:value={
    () => value ?? "",
    (next) => {
      value = next as T;
      onValueChange?.(next as T);
    }
  }
  class={cn("grid gap-3", className)}
  {...rest}
/>
