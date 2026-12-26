<script lang="ts">
  import { Toolbar } from "bits-ui";
  import type { ComponentProps } from "svelte";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
  import { toolStyle } from "./rich-text-editor";

  let {
    ref = $bindable(null),
    label,
    pressed,
    ...rest
  }: WithRef<Omit<ComponentProps<typeof IconButton>, "aria-label"> & { label: string; pressed?: boolean }> = $props();
</script>

<Tooltip>
  <TooltipTrigger>
    {#snippet child({ props })}
      <Toolbar.Button {...props}>
        {#snippet child({ props })}
          <IconButton {...props} bind:ref size="sm" aria-label={label} aria-pressed={pressed} class={toolStyle(pressed)} {...rest} />
        {/snippet}
      </Toolbar.Button>
    {/snippet}
  </TooltipTrigger>
  <TooltipContent aria-hidden="true">
    {label}
  </TooltipContent>
</Tooltip>
