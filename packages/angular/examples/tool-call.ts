import { Component } from "@angular/core";
import { ToolCall } from "@/components/ui/tool-call";

@Component({
  selector: "app-example",
  imports: [ToolCall],
  template: ` <div liteToolCall name="Search files" status="done" details="3 files found" [input]="input" [output]="output"></div> `,
})
export class Example {}
