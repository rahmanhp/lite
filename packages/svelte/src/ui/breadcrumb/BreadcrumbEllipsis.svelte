<script lang="ts">
  import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Collapsed middle levels; label it (for example "More pages") or wrap it in a menu trigger. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span bind:this={ref} data-slot="breadcrumb-ellipsis" class={cn("flex items-center [&_svg]:size-4", className)} {...rest}>
  <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
</span>
