<script lang="ts">
  import { NavigationMenu as NavPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<NavPrimitive.ContentProps> = $props();
</script>

<NavPrimitive.Content bind:ref data-slot="navigation-menu-content" class={cn("w-max p-2", className)} {...rest} />
