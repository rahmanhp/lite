<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { SlotsContext } from "./input-otp";

  let {
    ref = $bindable(null),
    index,
    class: className,
    ...rest
  }: WithRef<HTMLAttributes<HTMLDivElement> & { index: number }, "div"> = $props();

  const slotsOf = SlotsContext.get();
  const slot = $derived(slotsOf()[index]);
</script>

<div
  bind:this={ref}
  data-slot="input-otp-slot"
  data-active={slot?.isActive || undefined}
  class={cn(
    "relative flex h-11 w-10 items-center justify-center rounded-md border border-line bg-bg text-h5 text-fg transition-colors group-has-[[aria-invalid=true]]/otp:border-danger data-[active]:border-link data-[active]:ring-1 data-[active]:ring-link",
    className,
  )}
  {...rest}
>
  {slot?.char ?? ""}
  {#if slot?.hasFakeCaret}
    <span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span class="h-5 w-px animate-pulse bg-fg"></span>
    </span>
  {/if}
</div>
