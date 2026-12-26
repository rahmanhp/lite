import { Component } from "@angular/core";
import { SplitButton } from "@/components/ui/split-button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

@Component({
  selector: "app-example",
  imports: [DropdownMenuItem, SplitButton],
  template: `
    <div liteSplitButton (click)="save()" [menu]="menu">Save</div>
    <ng-template #menu><div liteDropdownMenuItem (select)="saveCopy()">Save as a copy</div></ng-template>
  `,
})
export class Example {}
