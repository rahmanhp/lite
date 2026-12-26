import { Component } from "@angular/core";
import { JsonViewer } from "@/components/ui/json-viewer";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-json-viewer-demo",
  imports: [JsonViewer],
  host: { class: "contents" },
  template: ` <div liteJsonViewer [value]="c.json.value" [title]="c.json.title" [defaultDepth]="2" class="max-w-140"></div> `,
})
export class JsonViewerDemo {
  protected readonly c = c;
}
