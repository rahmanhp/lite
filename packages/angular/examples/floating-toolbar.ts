import { Component } from "@angular/core";
import { FloatingToolbar, FloatingToolbarButton } from "@/components/ui/floating-toolbar";

@Component({
  selector: "app-example",
  imports: [FloatingToolbar, FloatingToolbarButton],
  template: `
    <div liteFloatingToolbar (selectionChange)="text.set($event)" [toolbar]="toolbarContent">
      <ng-template #toolbarContent>
        <button liteFloatingToolbarButton (click)="comment(text())">Comment</button>
      </ng-template>
      <article>…</article>
    </div>
  `,
})
export class Example {}
