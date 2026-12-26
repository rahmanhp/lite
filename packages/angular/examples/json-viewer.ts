import { Component } from "@angular/core";
import { JsonViewer } from "@/components/ui/json-viewer";

@Component({
  selector: "app-example",
  imports: [JsonViewer],
  template: ` <div liteJsonViewer [value]="response" title="response.json" [defaultDepth]="2"></div> `,
})
export class Example {}
