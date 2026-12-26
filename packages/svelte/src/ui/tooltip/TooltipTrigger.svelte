<script lang="ts">
  import { Tooltip as TooltipPrimitive } from "bits-ui";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), ...rest }: WithRef<TooltipPrimitive.TriggerProps> = $props();
</script>

<TooltipPrimitive.Trigger bind:ref {...rest} />
