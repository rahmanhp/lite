<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { SelectContext } from "./select";

  let { placeholder, children, ...rest }: HTMLAttributes<HTMLSpanElement> & { placeholder?: RenderNode } = $props();

  const selectOf = SelectContext.get();
  const select = $derived(selectOf());
</script>

<span style="pointer-events: none" {...rest}>
  {#if !select.value}<Render node={placeholder} />{:else if children}{@render children()}{:else}{@render select.options.get(
      select.value,
    )?.()}{/if}
</span>
