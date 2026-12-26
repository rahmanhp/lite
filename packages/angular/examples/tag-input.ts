import { Component } from "@angular/core";
import { TagInput } from "@/components/ui/tag-input";

@Component({
  selector: "app-example",
  imports: [TagInput],
  template: ` <div liteTagInput [(value)]="labels" aria-label="Labels" placeholder="Add a label"></div> `,
})
export class Example {}
