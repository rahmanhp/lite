<script lang="ts">
  import { FolderStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
</script>

<EmptyState>
  <EmptyStateIcon>
    <FolderStrokeIcon />
  </EmptyStateIcon>
  <EmptyStateTitle>No projects yet</EmptyStateTitle>
  <EmptyStateDescription>Create a project to start.</EmptyStateDescription>
  <Button size="sm">Create project</Button>
</EmptyState>
