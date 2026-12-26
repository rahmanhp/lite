import { FolderStrokeIcon } from "@liteds/icons-react-native";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";

<EmptyState>
  <EmptyStateIcon>
    <FolderStrokeIcon />
  </EmptyStateIcon>
  <EmptyStateTitle>No projects yet</EmptyStateTitle>
  <EmptyStateDescription>Create a project to start.</EmptyStateDescription>
  <Button size="sm">Create project</Button>
</EmptyState>
