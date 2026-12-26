import { booleanAttribute, Component, input } from "@angular/core";
import { TreeView } from "@/components/ui/tree-view";
import { navigationDemo as c } from "@/content/navigation-demo";
import { files } from "./shared";

@Component({
  selector: "app-tree-view-demo",
  imports: [TreeView],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-80 rounded-lg border border-line bg-bg p-2">
      @if (icons()) {
        <ul liteTreeView [aria-label]="c.tree.label" [items]="files" [expanded]="c.tree.defaultExpanded" [value]="c.tree.defaultValue"></ul>
      } @else {
        <ul liteTreeView [aria-label]="c.sections.label" [items]="c.sections.items" [expanded]="['start']" value="install"></ul>
      }
    </div>
  `,
})
export class TreeViewDemo {
  readonly icons = input(true, { transform: booleanAttribute });
  protected readonly c = c;
  protected readonly files = files;
}
