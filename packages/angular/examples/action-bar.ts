import { Component } from "@angular/core";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";

@Component({
  selector: "app-example",
  imports: [ActionBar, Button],
  template: `
    <div liteActionBar [count]="selected().length" (clear)="selected.set([])">
      <button liteButton variant="ghost" size="sm" (click)="archive()">Archive</button>
    </div>
  `,
})
export class Example {}
