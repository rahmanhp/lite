<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), children, ...rest }: WithRef<HTMLAttributes<HTMLTableSectionElement>, "tbody"> = $props();
</script>

<tbody bind:this={ref} data-slot="table-body" {...rest}>
  {@render children?.()}
</tbody>
