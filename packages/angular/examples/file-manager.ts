import { Component } from "@angular/core";
import { FileManager } from "@/components/ui/file-manager";

@Component({
  selector: "app-example",
  imports: [FileManager],
  template: `
    <section
      liteFileManager
      [files]="[
        { id: 'brand', name: 'Brand', kind: 'folder' },
        { id: 'plan', name: 'Launch plan.txt', kind: 'text', size: 18400, parent: 'brand' },
      ]"
      (opened)="open($event)"
      [onRename]="rename"
      [onMove]="move"
      [onDelete]="remove"
    ></section>
  `,
})
export class Example {}
