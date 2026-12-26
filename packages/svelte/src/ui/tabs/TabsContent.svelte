<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<TabsPrimitive.ContentProps> = $props();
</script>

<TabsPrimitive.Content bind:ref data-slot="tabs-content" class={cn("pt-4", className)} {...rest} />
