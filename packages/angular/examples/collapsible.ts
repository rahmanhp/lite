import { Component } from "@angular/core";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

@Component({
  selector: "app-example",
  imports: [Collapsible, CollapsibleContent, CollapsibleTrigger],
  template: `
    <div liteCollapsible>
      <button liteCollapsibleTrigger>Advanced settings</button>
      <div liteCollapsibleContent>…</div>
    </div>
  `,
})
export class Example {}
