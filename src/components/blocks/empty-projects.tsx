import { FileIcon } from "lite-icons-react";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { blocks } from "@/content/blocks";

const t = blocks.emptyProjects;

/** The first-run state: what will appear here, and one action to add the first item. */
export function EmptyProjects() {
  return (
    <EmptyState className="w-full max-w-120">
      <EmptyStateIcon>
        <FileIcon />
      </EmptyStateIcon>
      <EmptyStateTitle>{t.title}</EmptyStateTitle>
      <EmptyStateDescription>{t.text}</EmptyStateDescription>
      <Button>{t.action}</Button>
    </EmptyState>
  );
}
