import { Component } from "@angular/core";
import { ComparisonTable } from "@/components/ui/comparison-table";

@Component({
  selector: "app-example",
  imports: [ComparisonTable],
  template: `
    <div
      liteComparisonTable
      caption="Compare the plans"
      [columns]="[
        { id: 'free', name: 'Free', detail: '$0' },
        { id: 'team', name: 'Team', detail: '$12', badge: 'Popular' },
      ]"
      [groups]="[{ title: 'Work', rows: [{ label: 'Guests', values: { free: false, team: true } }] }]"
    ></div>
  `,
})
export class Example {}
