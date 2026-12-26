<script lang="ts">
  import { LinkStrokeIcon } from "@liteds/icons-svelte";
  import { IconButton } from "@/components/ui/icon-button";
  import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
</script>

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>
      {#snippet child({ props })}
        <IconButton {...props} aria-label="Copy link">
          <LinkStrokeIcon />
        </IconButton>
      {/snippet}
    </TooltipTrigger>
    <TooltipContent>Copy link</TooltipContent>
  </Tooltip>
</TooltipProvider>
