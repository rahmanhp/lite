<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} data-slot="input-otp-separator" role="separator" {...rest}>
  <span class="block h-0.5 w-2 rounded-full bg-line-strong"></span>
</div>
