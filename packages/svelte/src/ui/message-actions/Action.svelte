<script lang="ts">
  import { Toolbar } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
  import type { ActionProps } from "./message-actions";

  let { ref = $bindable(null), label, hold = false, class: className, ...rest }: WithRef<ActionProps> = $props();

  let hover = $state(false);
</script>

<Tooltip open={hold || hover} onOpenChange={(next) => (hover = next)}>
  <TooltipTrigger>
    {#snippet child({ props })}
      <Toolbar.Button {...props}>
        {#snippet child({ props })}
          <IconButton {...props} bind:ref size="sm" aria-label={label} class={cn("text-fg-muted hover:text-fg", className)} {...rest} />
        {/snippet}
      </Toolbar.Button>
    {/snippet}
  </TooltipTrigger>
  <TooltipContent aria-hidden="true">
    {label}
  </TooltipContent>
</Tooltip>
