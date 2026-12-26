<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { Select as SelectPrimitive } from "bits-ui";
  import { type Snippet, untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItemDisabled } from "../overlay-styles";
  import { CollectContext, SelectContext } from "./select";

  /** An option; the chosen one shows a check at the end. */
  let {
    ref = $bindable(null),
    class: className,
    value,
    children: label,
    ...rest
  }: WithRef<Omit<SelectPrimitive.ItemProps, "children" | "child">> & { children?: Snippet } = $props();

  const collecting = CollectContext.get()();
  untrack(() => SelectContext.get()().options).set(
    untrack(() => value),
    untrack(() => label),
  );
</script>

{#if !collecting}
  <SelectPrimitive.Item
    bind:ref
    data-slot="select-item"
    {value}
    class={cn(
      "relative flex h-8 cursor-pointer items-center gap-2 rounded-sm pr-8 pl-2 text-small text-fg outline-none select-none data-[highlighted]:bg-muted",
      menuItemDisabled,
      className,
    )}
    {...rest}
  >
    {#snippet children({ selected })}
      <span>{@render label?.()}</span>
      {#if selected}
        <span aria-hidden="true" class="absolute right-2 flex">
          <CheckStrokeIcon aria-hidden="true" class="size-4" />
        </span>
      {/if}
    {/snippet}
  </SelectPrimitive.Item>
{/if}
