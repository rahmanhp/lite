<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type BadgeProps, badgeVariants } from "./badge";

  let { ref = $bindable(null), class: className, variant, size, dot, children, ...rest }: WithRef<BadgeProps, "span"> = $props();
</script>

<span bind:this={ref} data-slot="badge" class={cn(badgeVariants({ variant, size }), className)} {...rest}>
  {#if dot}
    <span aria-hidden="true" class="size-1.5 rounded-full bg-current"></span>
  {/if}{@render children?.()}
</span>
