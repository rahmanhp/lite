import { Component } from "@angular/core";
import { DiffViewer } from "@/components/ui/diff-viewer";

@Component({
  selector: "app-example",
  imports: [DiffViewer],
  template: `
    <figure
      liteDiffViewer
      name="src/theme.ts"
      [before]="before"
      [after]="after"
      [status]="status"
      [onAccept]="accept"
      [onReject]="reject"
    ></figure>
  `,
})
export class Example {}
