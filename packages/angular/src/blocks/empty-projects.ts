import { Component } from "@angular/core";
import { fileStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = { title: "No projects yet", text: "Create a project to start adding pages.", action: "Create project" } as const;

@Component({
  selector: "app-empty-projects",
  imports: [Button, EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, Icon],
  host: { class: "contents" },
  template: `
    <div liteEmptyState class="w-full max-w-120">
      <div liteEmptyStateIcon>
        <svg [liteIcon]="fileStrokeIcon"></svg>
      </div>
      <h3 liteEmptyStateTitle>{{ content.title }}</h3>
      <p liteEmptyStateDescription>{{ content.text }}</p>
      <button liteButton>{{ content.action }}</button>
    </div>
  `,
})
export class EmptyProjects {
  protected readonly fileStrokeIcon = fileStrokeIcon;
  protected readonly content = content;
}
