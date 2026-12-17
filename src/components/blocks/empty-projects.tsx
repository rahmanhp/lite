import { FileStrokeIcon } from "@liteds/icons-react";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";

/** Example content: replace it with your own. */
const content = { title: "No projects yet", text: "Create a project to start adding pages.", action: "Create project" } as const;

/** The first-run state: what will appear here, and one action to add the first item. */
export function EmptyProjects() {
  return (
    <EmptyState className="w-full max-w-120">
      <EmptyStateIcon>
        <FileStrokeIcon />
      </EmptyStateIcon>
      <EmptyStateTitle>{content.title}</EmptyStateTitle>
      <EmptyStateDescription>{content.text}</EmptyStateDescription>
      <Button>{content.action}</Button>
    </EmptyState>
  );
}
