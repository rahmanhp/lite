<script lang="ts">
  import { onDestroy } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItem } from "../overlay-styles";
  import type { CommandItemProps } from "./command";
  import { useCommand, useGroup } from "./command.svelte";

  let {
    ref = $bindable(null),
    value,
    disabled,
    onSelect,
    class: className,
    children,
    ...rest
  }: WithRef<CommandItemProps, "div"> = $props();

  const command = useCommand();
  const id = $props.id();
  // An item without a `value` goes by the words in it.
  let words = $state("");
  $effect(() => {
    if (ref) words = ref.textContent?.trim() ?? "";
  });
  const text = $derived(value ?? words);
  const run = () => {
    if (!disabled) onSelect?.();
  };
  command.options.set(id, { text: () => text, group: useGroup(), run });
  onDestroy(() => command.options.delete(id));
  const active = $derived(command.active === id);
</script>

{#if command.fits(text)}
  <!-- The keys go to the search field, which keeps the focus. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
  <div
    bind:this={ref}
    {id}
    data-slot="command-item"
    role="option"
    aria-selected={active}
    data-selected={active}
    aria-disabled={disabled}
    data-disabled={disabled}
    class={cn(menuItem, "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50", className)}
    onpointermove={() => {
      if (!disabled) command.active = id;
    }}
    onclick={run}
    {...rest}
  >
    {@render children?.()}
  </div>
{/if}
