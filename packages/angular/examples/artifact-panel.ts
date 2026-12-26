import { Component } from "@angular/core";
import { ArtifactPanel } from "@/components/ui/artifact-panel";

@Component({
  selector: "app-example",
  imports: [ArtifactPanel],
  template: `
    <section
      liteArtifactPanel
      [(version)]="version"
      title="Welcome page"
      type="Web page"
      [code]="source"
      [versions]="3"
      [preview]="page"
      [onClose]="close"
    ></section>
    <ng-template #page><h1>Welcome</h1></ng-template>
  `,
})
export class Example {}
