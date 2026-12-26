import { Component } from "@angular/core";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger, Portal],
  template: `
    <ng-container liteContextMenu>
      <div liteContextMenuTrigger>…</div>
      <div *litePortal liteContextMenuContent>
        <div liteContextMenuItem (select)="rename()">Rename</div>
        <div liteContextMenuItem tone="danger" (select)="remove()">Delete</div>
      </div>
    </ng-container>
  `,
})
export class Example {}
