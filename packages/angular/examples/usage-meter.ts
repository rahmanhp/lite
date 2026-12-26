import { Component } from "@angular/core";
import { UsageMeter } from "@/components/ui/usage-meter";

@Component({
  selector: "app-example",
  imports: [UsageMeter],
  template: `
    <div liteUsageMeter label="Storage" [used]="88" [limit]="100" [format]="(n) => n + ' GB'" note="Starts again on 1 January"></div>
  `,
})
export class Example {}
