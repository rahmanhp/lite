<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuLabel } from "../overlay-styles";
  import { CollectContext } from "./select";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<SelectPrimitive.GroupHeadingProps> = $props();

  const collecting = CollectContext.get()();
</script>

{#if !collecting}
  <SelectPrimitive.GroupHeading bind:ref class={cn(menuLabel, className)} {...rest} />
{/if}
