<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { SIZES, type SpinnerProps } from "./spinner";

  /** Figma `Web / Spinner`: a `muted` ring with a `primary` arc; 16, 20, 24, 32. */
  let { ref = $bindable(null), class: className, size = 20, label, ...rest }: WithRef<SpinnerProps, "svg"> = $props();
</script>

<svg
  bind:this={ref}
  data-slot="spinner"
  viewBox="0 0 24 24"
  fill="none"
  role={label ? "status" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
  class={cn("shrink-0 animate-spin", SIZES[size], className)}
  {...rest}
>
  <circle cx="12" cy="12" r="10" stroke-width="3" class="stroke-muted"></circle>
  <path d="M12 2a10 10 0 0 1 10 10" stroke-width="3" stroke-linecap="round" class="stroke-primary"></path>
</svg>
