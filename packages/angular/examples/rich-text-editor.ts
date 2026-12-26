import { Component } from "@angular/core";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

@Component({
  selector: "app-example",
  imports: [RichTextEditor],
  template: ` <div liteRichTextEditor [(value)]="html" aria-label="Description" placeholder="Write something"></div> `,
})
export class Example {}
