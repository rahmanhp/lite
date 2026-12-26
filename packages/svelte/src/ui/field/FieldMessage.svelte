<script lang="ts">
  import { WarningStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { useField } from "./field";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLParagraphElement>, "p"> = $props();

  const fieldOf = useField();
  const field = $derived(fieldOf());
</script>

<p
  bind:this={ref}
  id={field.messageId}
  data-slot="field-message"
  class={cn(
    "flex items-center gap-1 text-caption [&_svg]:size-3.5 [&_svg]:shrink-0",
    field.invalid ? "text-danger" : "text-fg-muted",
    className,
  )}
  {...rest}
>
  {#if field.invalid}
    <WarningStrokeIcon aria-hidden="true" />
  {/if}
  {@render children?.()}
</p>
