<script lang="ts">
  import { untrack } from "svelte";
  import type { WithRef } from "@/lib/node";
  import type { CommandInputProps } from "./command";
  import { useCommand } from "./command.svelte";

  /** The bare search field of a Command or a Combobox. */
  let {
    ref = $bindable(null),
    value = $bindable(),
    onValueChange,
    expanded = true,
    ...rest
  }: WithRef<CommandInputProps, "input"> & { expanded?: boolean } = $props();

  const command = useCommand();
  untrack(() => {
    if (value !== undefined) command.query = value;
  });
  $effect.pre(() => {
    if (value !== undefined) command.query = value;
  });
</script>

<input
  bind:this={ref}
  id={command.inputId}
  type="text"
  role="combobox"
  autocomplete="off"
  autocorrect="off"
  spellcheck={false}
  aria-autocomplete="list"
  aria-expanded={expanded}
  aria-controls={command.listId}
  aria-activedescendant={expanded ? command.active : undefined}
  bind:value={
    () => command.query,
    (next) => {
      command.query = next;
      if (value !== undefined) value = next;
      onValueChange?.(next);
    }
  }
  {...rest}
/>
