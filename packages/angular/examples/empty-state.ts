import { Component } from "@angular/core";
import { folderStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-example",
  imports: [Button, EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, Icon],
  template: `
    <div liteEmptyState>
      <div liteEmptyStateIcon>
        <svg [liteIcon]="folderStrokeIcon"></svg>
      </div>
      <h3 liteEmptyStateTitle>No projects yet</h3>
      <p liteEmptyStateDescription>Create a project to start.</p>
      <button liteButton size="sm">Create project</button>
    </div>
  `,
})
export class Example {
  protected readonly folderStrokeIcon = folderStrokeIcon;
}
