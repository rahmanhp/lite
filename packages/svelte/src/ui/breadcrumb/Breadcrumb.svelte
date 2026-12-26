<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Breadcrumb`: Full or Collapsed; give it an `aria-label` such as "Breadcrumb". */
  let { ref = $bindable(null), children, ...rest }: WithRef<HTMLAttributes<HTMLElement>, "nav"> = $props();
</script>

<nav bind:this={ref} data-slot="breadcrumb" {...rest}>
  {@render children?.()}
</nav>
