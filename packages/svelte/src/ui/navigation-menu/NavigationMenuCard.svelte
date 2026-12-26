<script lang="ts">
  import { NavigationMenu as NavPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** A link inside an open menu: title and a muted description. */
  let {
    ref = $bindable(null),
    class: className,
    title,
    description,
    ...rest
  }: WithRef<Omit<NavPrimitive.LinkProps, "title"> & { title: string; description?: string }> = $props();
</script>

<NavPrimitive.Link bind:ref class={cn("flex w-56 flex-col gap-0.5 rounded-sm p-3 transition-colors hover:bg-muted", className)} {...rest}>
  <span class="text-small font-semibold text-fg">{title}</span>
  {#if description}
    <span class="text-caption text-fg-muted">{description}</span>
  {/if}
</NavPrimitive.Link>
