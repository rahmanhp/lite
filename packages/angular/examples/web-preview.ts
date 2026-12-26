import { Component } from "@angular/core";
import { WebPreview } from "@/components/ui/web-preview";

@Component({
  selector: "app-example",
  imports: [WebPreview],
  template: ` <section liteWebPreview [(device)]="device" title="The welcome page" src="https://preview.example.com"></section> `,
})
export class Example {}
