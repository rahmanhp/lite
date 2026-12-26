<script lang="ts">
  import { Separator } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuSeparator } from "../overlay-styles";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<Separator.RootProps> = $props();
</script>

<Separator.Root bind:ref decorative class={cn(menuSeparator, className)} {...rest} />
