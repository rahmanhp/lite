import { Component, input } from "@angular/core";
import { OrgChart } from "@/components/ui/org-chart";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-org-chart-demo",
  imports: [OrgChart],
  host: { class: "contents" },
  template: `
    <div
      liteOrgChart
      [root]="c.org.team"
      [layout]="layout()"
      [defaultDepth]="layout() === 'tree' ? 2 : 3"
      [class]="layout() === 'list' ? 'max-w-104' : ''"
    ></div>
  `,
})
export class OrgChartDemo {
  readonly layout = input<"list" | "tree">("tree");
  protected readonly c = c;
}
