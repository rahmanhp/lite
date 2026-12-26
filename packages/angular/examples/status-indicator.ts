import { Component } from "@angular/core";
import { StatusIndicator } from "@/components/ui/status-indicator";

@Component({
  selector: "app-example",
  imports: [StatusIndicator],
  template: ` <span liteStatusIndicator tone="success" pulse>Online</span> `,
})
export class Example {}
