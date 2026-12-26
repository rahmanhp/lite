import { Component, type TemplateRef } from "@angular/core";
import { ComparisonTable } from "@/components/ui/comparison-table";
import { dataDemo as c } from "@/content/data-demo";
import { Button } from "@/components/ui/button";

@Component({
  selector: "app-comparison-table-demo",
  imports: [Button, ComparisonTable],
  host: { class: "contents" },
  template: `
    <div
      liteComparisonTable
      [caption]="c.plans.caption"
      [columns]="columns(choose)"
      [groups]="c.plans.groups.map((group) => ({ ...group, rows: [...group.rows] }))"
    ></div>
    <ng-template #choose let-column>
      <button
        liteButton
        size="sm"
        [variant]="column.id === 'team' ? 'primary' : 'secondary'"
        [aria-label]="c.plans.choose + ' ' + column.name"
        class="w-full"
      >
        {{ c.plans.choose }}
      </button>
    </ng-template>
  `,
})
export class ComparisonTableDemo {
  protected readonly c = c;
  protected columns(template: TemplateRef<unknown>) {
    return c.plans.columns.map((column) => ({
      ...column,
      badge: column.id === "team" ? c.plans.popular : undefined,
      action: { template, context: { $implicit: column } },
    }));
  }
}
