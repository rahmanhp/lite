<script setup lang="ts">
import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-vue";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <IconButton aria-label="More actions">
        <DotsThreeHorizontalStrokeIcon />
      </IconButton>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem @select="edit">Edit</DropdownMenuItem>
      <DropdownMenuItem tone="danger" @select="remove">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
