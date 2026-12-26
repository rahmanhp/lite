<script setup lang="ts">
import { FolderStrokeIcon } from "@liteds/icons-vue";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
</script>

<template>
  <EmptyState>
    <EmptyStateIcon>
      <FolderStrokeIcon />
    </EmptyStateIcon>
    <EmptyStateTitle>No projects yet</EmptyStateTitle>
    <EmptyStateDescription>Create a project to start.</EmptyStateDescription>
    <Button size="sm">Create project</Button>
  </EmptyState>
</template>
