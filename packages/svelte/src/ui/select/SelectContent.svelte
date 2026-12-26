<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import { onMount, type Snippet } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuPanel } from "../overlay-styles";
  import { SelectContext } from "./select";
  import SelectOptions from "./SelectOptions.svelte";

  /** The option list: a Material/Overlay menu as wide as the trigger, 4px below it. */
  let { ref = $bindable(null), class: className, sideOffset = 4, children, ...rest }: WithRef<SelectPrimitive.ContentProps> = $props();

  const selectOf = SelectContext.get();
  const select = $derived(selectOf());

  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
</script>

{#if mounted && select.value && !select.options.has(select.value)}
  <SelectOptions children={children as Snippet} />
{/if}
<SelectPrimitive.Portal>
  <SelectPrimitive.Content
    bind:ref
    data-slot="select-content"
    {sideOffset}
    class={cn(menuPanel, "max-h-(--bits-select-content-available-height) min-w-(--bits-select-anchor-width) overflow-y-auto", className)}
    {...rest}
  >
    <SelectPrimitive.Viewport class="flex flex-col gap-0.5">
      {@render children?.()}
    </SelectPrimitive.Viewport>
  </SelectPrimitive.Content>
</SelectPrimitive.Portal>
