<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import type { WithRef } from "@/lib/node";
  import { CollectContext } from "./select";

  let { ref = $bindable(null), children, ...rest }: WithRef<SelectPrimitive.GroupProps> = $props();

  const collecting = CollectContext.get()();
</script>

{#if collecting}
  {@render children?.()}
{:else}
  <SelectPrimitive.Group bind:ref {...rest}>{@render children?.()}</SelectPrimitive.Group>
{/if}
