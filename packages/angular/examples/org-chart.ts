import { Component } from "@angular/core";
import { OrgChart } from "@/components/ui/org-chart";

@Component({
  selector: "app-example",
  imports: [OrgChart],
  template: `
    <div
      liteOrgChart
      [root]="{
        id: 'ratna',
        name: 'Ratna Dewanti',
        detail: 'Chief executive',
        reports: [{ id: 'budi', name: 'Budi Santoso', detail: 'Head of engineering' }],
      }"
    ></div>
  `,
})
export class Example {}
