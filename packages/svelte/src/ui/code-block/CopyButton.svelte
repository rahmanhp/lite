<script lang="ts">
  import { CheckStrokeIcon, CopyStrokeIcon } from "@liteds/icons-svelte";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip";
  import type { CopyButtonProps } from "./code-block";

  /**
   * A Ghost icon button that copies `text`. Its tooltip names the action on hover and says "Copied" for 2 seconds after a
   * click (the icon turns into a check), and the result is announced to screen readers.
   */
  let { ref = $bindable(null), text, label, copiedLabel, size = "sm", ...rest }: WithRef<CopyButtonProps> = $props();

  let copied = $state(false);
  let hover = $state(false);
  $effect(() => {
    if (!copied) return;
    const timer = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(timer);
  });
</script>

<TooltipProvider>
  <Tooltip open={copied || hover} onOpenChange={(next) => (hover = next)}>
    <TooltipTrigger>
      {#snippet child({ props })}
        <IconButton
          {...props}
          bind:ref
          {size}
          aria-label={copied ? copiedLabel : label}
          onclick={async () => {
            await navigator.clipboard?.writeText(text);
            copied = true;
          }}
          {...rest}
        >
          {#if copied}
            <CheckStrokeIcon />
          {:else}
            <CopyStrokeIcon />
          {/if}
        </IconButton>
      {/snippet}
    </TooltipTrigger>
    <TooltipContent aria-hidden="true">
      {copied ? copiedLabel : label}
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
<span role="status" class="sr-only">{copied ? copiedLabel : ""}</span>
