<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { CommandGroupProps } from "./command";
  import { setGroup, useCommand } from "./command.svelte";

  /** A group with its Caption label (`heading`). It hides when none of its items fit. */
  let { ref = $bindable(null), heading, class: className, children, ...rest }: WithRef<CommandGroupProps, "div"> = $props();

  const command = useCommand();
  const id = $props.id();
  setGroup(id);
  const shown = $derived(!command.ready || [...command.matches].some((option) => command.options.get(option)?.group === id));
</script>

<div
  bind:this={ref}
  role="presentation"
  style:display={shown ? undefined : "none"}
  class={cn("flex flex-col gap-0.5", className)}
  {...rest}
>
  {#if heading}
    <div {id} aria-hidden="true" class="flex h-7 items-center px-2 text-caption font-medium text-fg-muted">{heading}</div>
  {/if}
  <div role="group" aria-labelledby={heading ? id : undefined}>{@render children?.()}</div>
</div>
