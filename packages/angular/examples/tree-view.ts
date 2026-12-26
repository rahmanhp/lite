import { Component } from "@angular/core";
import { TreeView } from "@/components/ui/tree-view";

@Component({
  selector: "app-example",
  imports: [TreeView],
  template: `
    <ul
      liteTreeView
      aria-label="Project files"
      [items]="[{ id: 'src', label: 'src', children: [{ id: 'page', label: 'page.tsx' }] }]"
      [expanded]="['src']"
      (valueChange)="openFile($event)"
    ></ul>
  `,
})
export class Example {}
