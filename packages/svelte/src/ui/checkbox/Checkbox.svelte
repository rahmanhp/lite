<script lang="ts">
  import { CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-svelte";
  import { Checkbox as CheckboxPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type CheckboxProps, checkboxVariants } from "./checkbox";

  let {
    ref = $bindable(null),
    class: className,
    size,
    defaultChecked = false,
    checked = $bindable(defaultChecked),
    onCheckedChange,
    ...rest
  }: WithRef<CheckboxProps> = $props();

  function change(next: boolean) {
    checked = next;
    onCheckedChange?.(next);
  }
</script>

<CheckboxPrimitive.Root
  bind:ref
  data-slot="checkbox"
  bind:checked={() => checked === true, change}
  bind:indeterminate={() => checked === "indeterminate", () => {}}
  class={cn(checkboxVariants({ size }), className)}
  {...rest}
>
  {#snippet children({ checked, indeterminate })}
    {#if checked || indeterminate}
      <span
        data-state={indeterminate ? "indeterminate" : "checked"}
        data-disabled={rest.disabled ? "" : undefined}
        class="group flex items-center justify-center"
        style="pointer-events: none"
      >
        <CheckStrokeIcon aria-hidden="true" class="group-data-[state=indeterminate]:hidden" />
        <MinusStrokeIcon aria-hidden="true" class="hidden group-data-[state=indeterminate]:block" />
      </span>
    {/if}
  {/snippet}
</CheckboxPrimitive.Root>
