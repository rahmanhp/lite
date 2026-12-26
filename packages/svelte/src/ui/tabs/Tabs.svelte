<script lang="ts" generics="T extends string = string">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import type { WithRef } from "@/lib/node";
  import type { TabsProps } from "./tabs";

  let { ref = $bindable(null), defaultValue, value = $bindable(), onValueChange, ...rest }: WithRef<TabsProps<T>> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });
</script>

<TabsPrimitive.Root
  bind:ref
  bind:value={
    () => value ?? "",
    (next) => {
      value = next as T;
      onValueChange?.(next as T);
    }
  }
  {...rest}
/>
