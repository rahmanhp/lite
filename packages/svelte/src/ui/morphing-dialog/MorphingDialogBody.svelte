<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { fly } from "svelte/transition";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { useCalm } from "../effect-utils";

  /** What only the dialog has: it fades in once the dialog is open. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();

  const calm = useCalm();
</script>

<div
  bind:this={ref}
  in:fly|global={{ y: calm.current ? 0 : 8, delay: 120, duration: 250 }}
  out:fly|global={{ y: 0, duration: 100 }}
  data-slot="morphing-dialog-body"
  class={cn("text-small text-fg-muted", className)}
  {...rest}
>
  {@render children?.()}
</div>
