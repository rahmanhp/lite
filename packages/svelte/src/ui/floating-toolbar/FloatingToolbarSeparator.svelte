<script lang="ts">
  import { Separator } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<Separator.RootProps> = $props();
</script>

<Separator.Root bind:ref orientation="vertical" class={cn("mx-1 h-5 w-px shrink-0 bg-line", className)} {...rest} />
