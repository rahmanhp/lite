<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { FieldContext, type FieldProps } from "./field";

  /** Figma `Web / Field`: Label, control and help or error message, 6px apart. Wires ids and ARIA for you. */
  let {
    ref = $bindable(null),
    class: className,
    invalid = false,
    disabled = false,
    id,
    children,
    ...rest
  }: WithRef<FieldProps, "div"> = $props();

  const autoId = $props.id();
  const fieldId = $derived(id ?? autoId);

  FieldContext.set(() => ({ id: fieldId, messageId: `${fieldId}-message`, invalid, disabled }));
</script>

<div bind:this={ref} data-slot="field" data-disabled={disabled || undefined} class={cn("group flex flex-col gap-1.5", className)} {...rest}>
  {@render children?.()}
</div>
