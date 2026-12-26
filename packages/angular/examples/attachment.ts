import { Component } from "@angular/core";
import { Attachment } from "@/components/ui/attachment";

@Component({
  selector: "app-example",
  imports: [Attachment],
  template: ` <div liteAttachment name="brief.pdf" [size]="1_200_000" status="uploading" [progress]="60" [onRemove]="remove"></div> `,
})
export class Example {}
