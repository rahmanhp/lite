<script lang="ts">
  import { Label as LabelPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import type { LabelProps } from "./label";

  /** Figma `Web / Label`: Default, Required (`*` in `danger`), Optional (muted hint). Body/Small Medium. */
  let { ref = $bindable(null), class: className, required, hint, children, ...rest }: LabelProps = $props();
</script>

<LabelPrimitive.Root
  bind:ref
  data-slot="label"
  class={cn(
    "inline-flex items-center gap-1 text-small font-medium text-fg select-none peer-disabled:opacity-50 group-data-[disabled=true]:opacity-50",
    className,
  )}
  {...rest}
>
  {@render children?.()}
  {#if required}
    <span aria-hidden="true" class="text-danger">*</span>
  {/if}
  {#if hint}
    <span class="font-regular text-fg-muted"><Render node={hint} /></span>
  {/if}
</LabelPrimitive.Root>
