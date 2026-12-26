import { Component } from "@angular/core";
import { BranchSwitcher } from "@/components/ui/branch-switcher";

@Component({
  selector: "app-example",
  imports: [BranchSwitcher],
  template: ` <lite-branch-switcher [(index)]="index" [count]="versions.length"></lite-branch-switcher> `,
})
export class Example {}
