import { Component } from "@angular/core";
import { folderStrokeIcon } from "@liteds/icons-angular";
import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-example",
  imports: [Icon, Sidebar, SidebarItem, SidebarLabel],
  template: `
    <nav liteSidebar aria-label="Main" [collapsed]="collapsed">
      <a liteSidebarItem href="/projects" active>
        <svg [liteIcon]="folderStrokeIcon"></svg>
        <span liteSidebarLabel>Projects</span>
      </a>
    </nav>
  `,
})
export class Example {
  protected readonly folderStrokeIcon = folderStrokeIcon;
}
