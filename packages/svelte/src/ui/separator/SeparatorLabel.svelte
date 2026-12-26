<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Separator from "./Separator.svelte";

  /** Figma `Web / Separator`, Label: text such as "or" between two lines. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="separator-label"
  class={cn("flex w-full items-center gap-3 text-caption text-fg-muted", className)}
  {...rest}
>
  <Separator class="flex-1" />
  {@render children?.()}
  <Separator class="flex-1" />
</div>
