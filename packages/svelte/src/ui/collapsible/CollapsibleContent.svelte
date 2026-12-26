<script lang="ts">
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), ...rest }: WithRef<CollapsiblePrimitive.ContentProps> = $props();
</script>

<CollapsiblePrimitive.Content bind:ref data-slot="collapsible-content" {...rest} />
