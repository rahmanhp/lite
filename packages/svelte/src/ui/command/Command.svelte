<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { CommandProps } from "./command";
  import { CommandState, defaultFilter } from "./command.svelte";

  /** Figma `Web / Command`: search field over grouped results (Results or Empty); filters as you type. */
  let {
    ref = $bindable(null),
    label,
    filter = defaultFilter,
    shouldFilter = true,
    onkeydown,
    class: className,
    children,
    ...rest
  }: WithRef<CommandProps, "div"> = $props();

  const id = $props.id();
  const command = new CommandState(id, { filter: () => filter, shouldFilter: () => shouldFilter });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={ref}
  data-slot="command"
  class={cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-md", className)}
  onkeydown={(event) => {
    onkeydown?.(event);
    command.onKeyDown(event);
  }}
  {...rest}
>
  {#if label}
    <label for={command.inputId} class="sr-only">{label}</label>
  {/if}
  {@render children?.()}
</div>
