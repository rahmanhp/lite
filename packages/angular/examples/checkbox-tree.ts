import { Component } from "@angular/core";
import { CheckboxTree } from "@/components/ui/checkbox-tree";

@Component({
  selector: "app-example",
  imports: [CheckboxTree],
  template: `
    <lite-checkbox-tree
      [(value)]="allowed"
      aria-label="Permissions"
      [items]="[{ id: 'projects', label: 'Projects', children: [{ id: 'see', label: 'See files' }] }]"
    ></lite-checkbox-tree>
  `,
})
export class Example {}
