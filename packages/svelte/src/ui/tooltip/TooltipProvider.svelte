<script lang="ts">
  import { Tooltip as TooltipPrimitive } from "bits-ui";

  /** Wrap the app (or a section) once; tooltips share its delay. */
  let { delayDuration = 300, ...rest }: TooltipPrimitive.ProviderProps = $props();
</script>

<TooltipPrimitive.Provider {delayDuration} {...rest} />
