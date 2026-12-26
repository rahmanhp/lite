import { Component } from "@angular/core";
import { VersionHistory } from "@/components/ui/version-history";

@Component({
  selector: "app-example",
  imports: [VersionHistory],
  template: `
    <section liteVersionHistory [(checked)]="chosen" [versions]="versions" [onRestore]="(version) => restore(version.id)"></section>
  `,
})
export class Example {}
