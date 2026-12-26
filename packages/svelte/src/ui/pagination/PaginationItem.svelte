<script lang="ts">
  import type { HTMLLiAttributes } from "svelte/elements";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), children, ...rest }: WithRef<HTMLLiAttributes, "li"> = $props();
</script>

<li bind:this={ref} data-slot="pagination-item" {...rest}>{@render children?.()}</li>
