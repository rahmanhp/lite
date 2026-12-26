import { Component } from "@angular/core";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";

@Component({
  selector: "app-example",
  imports: [FileUpload, FileUploadItem],
  template: `
    <div liteFileUpload id="files" multiple title="Drop files here or browse" (files)="upload($event)">
      <div liteFileUploadItem name="report.pdf" detail="1.2 MB" removeLabel="Remove report.pdf" [onRemove]="remove"></div>
    </div>
  `,
})
export class Example {}
