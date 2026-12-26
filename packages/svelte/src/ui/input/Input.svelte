<script lang="ts">
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { ICON_PAD, ICON_POS, type InputProps, inputVariants } from "./input";

  let {
    ref = $bindable(null),
    class: className,
    size,
    leadingIcon,
    type = "text",
    defaultValue,
    value = $bindable(),
    ...rest
  }: WithRef<InputProps, "input"> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });
</script>

{#snippet input()}
  <input
    bind:this={ref}
    data-slot="input"
    {type}
    {defaultValue}
    bind:value
    class={cn(inputVariants({ size }), leadingIcon && ICON_PAD[size ?? "md"], !leadingIcon && className)}
    {...rest}
  />
{/snippet}

{#if !leadingIcon}
  {@render input()}
{:else}
  <div data-slot="input-group" class={cn("relative flex w-full", className)}>
    <span
      aria-hidden="true"
      class={cn("pointer-events-none absolute top-1/2 flex -translate-y-1/2 text-fg-muted [&_svg]:size-4", ICON_POS[size ?? "md"])}
    >
      <Render node={leadingIcon} />
    </span>
    {@render input()}
  </div>
{/if}
