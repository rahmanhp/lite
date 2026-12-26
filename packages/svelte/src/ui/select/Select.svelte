<script lang="ts" generics="T extends string = string">
  import { Select as SelectPrimitive } from "bits-ui";
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import { SvelteMap } from "svelte/reactivity";
  import { SelectContext, type SelectProps } from "./select";

  let {
    defaultValue,
    value = $bindable(),
    onValueChange,
    open = $bindable(false),
    onOpenChange,
    children,
    ...rest
  }: SelectProps<T> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });

  // What each option shows, so that the trigger can show the chosen one while the list is closed.
  const options = new SvelteMap<string, Snippet | undefined>();
  SelectContext.set(() => ({ options, value: value ?? "" }));
</script>

<SelectPrimitive.Root
  type="single"
  bind:value={
    () => value ?? "",
    (next) => {
      value = next as T;
      onValueChange?.(next as T);
    }
  }
  bind:open={
    () => open,
    (next) => {
      open = next;
      onOpenChange?.(next);
    }
  }
  {...rest}
>
  {@render children?.()}
</SelectPrimitive.Root>
