<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Pagination`: Full (numbered pages) or Simple ("Page 2 of 10" with arrows). Name it with `aria-label`. */
  let { ref = $bindable(null), children, ...rest }: WithRef<HTMLAttributes<HTMLElement>, "nav"> = $props();
</script>

<nav bind:this={ref} data-slot="pagination" {...rest}>
  {@render children?.()}
</nav>
