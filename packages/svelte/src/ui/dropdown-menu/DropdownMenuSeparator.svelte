<script lang="ts">
  import { DropdownMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuSeparator } from "../overlay-styles";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<MenuPrimitive.SeparatorProps> = $props();
</script>

<MenuPrimitive.Separator bind:ref class={cn(menuSeparator, className)} {...rest} />
