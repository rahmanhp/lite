<script lang="ts">
  import { NavigationMenu as NavPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<NavPrimitive.ListProps> = $props();
</script>

<NavPrimitive.List bind:ref data-slot="navigation-menu-list" class={cn("flex items-center gap-1", className)} {...rest} />
