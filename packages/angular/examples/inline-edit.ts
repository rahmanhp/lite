import { Component } from "@angular/core";
import { InlineEdit } from "@/components/ui/inline-edit";

@Component({
  selector: "app-example",
  imports: [InlineEdit],
  template: ` <div liteInlineEdit label="Project name" [value]="name" [onSave]="(name) => rename(name)" class="text-h4"></div> `,
})
export class Example {}
