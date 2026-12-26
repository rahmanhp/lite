<script setup lang="ts">
import { LinkStrokeIcon } from "@liteds/icons-vue";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
</script>

<template>
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger as-child>
        <IconButton aria-label="Copy link">
          <LinkStrokeIcon />
        </IconButton>
      </TooltipTrigger>
      <TooltipContent>Copy link</TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
