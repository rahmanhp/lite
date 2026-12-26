<script lang="ts" generics="T extends string = string">
  import { Accordion as AccordionPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import type { WithRef } from "@/lib/node";
  import type { AccordionProps } from "./accordion";

  /** Figma `Web / Accordion`: items with a `line` bottom border; 52px trigger, chevron turns up when open. */
  let {
    ref = $bindable(null),
    type,
    collapsible = false,
    defaultValue,
    value = $bindable(),
    onValueChange,
    ...rest
  }: WithRef<AccordionProps<T>> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });

  // The value is one string or a list of them, which goes with `type`.
  const root = $derived(rest as object);
</script>

<AccordionPrimitive.Root
  bind:ref
  type={type as "single"}
  data-slot="accordion"
  bind:value={
    () => (value ?? (type === "multiple" ? [] : "")) as string,
    (next) => {
      // One stays open unless it is `collapsible`.
      if (next === "" && !collapsible) return;
      value = next as typeof value;
      (onValueChange as ((next: string | string[]) => void) | undefined)?.(next);
    }
  }
  {...root}
/>
