<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { useCommand } from "./command.svelte";

  /** Shown when nothing fits what was typed. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();

  const command = useCommand();
</script>

{#if command.ready && command.matches.size === 0}
  <div bind:this={ref} role="presentation" class={cn("py-8 text-center text-small text-fg-muted", className)} {...rest}>
    {@render children?.()}
  </div>
{/if}
