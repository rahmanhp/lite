import { Component, computed, signal, type TemplateRef, viewChild } from "@angular/core";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import { dataDemo as c } from "@/content/data-demo";
import { KINDS } from "./shared";

@Component({
  selector: "app-activity-feed-demo",
  imports: [ActivityFeed, Button],
  host: { class: "contents" },
  template: `
    <ng-template #strong let-text
      ><strong>{{ text }}</strong></ng-template
    >
    <div class="flex w-full max-w-120 flex-col items-center gap-6">
      <button liteButton variant="secondary" size="sm" (click)="more.set(more() + 1)">{{ c.activity.add }}</button>
      <div liteActivityFeed [items]="entries()"></div>
    </div>
  `,
})
export class ActivityFeedDemo {
  private readonly strong = viewChild.required<TemplateRef<unknown>>("strong");
  protected readonly more = signal(0);
  protected readonly items = computed(() => [
    ...Array.from({ length: this.more() }, (_, i) => ({ ...c.activity.next, id: `new-${this.more() - i}` })),
    ...c.activity.items,
  ]);
  protected readonly entries = computed(() =>
    this.items().map((item) => ({
      ...item,
      icon: KINDS[item.kind],
      action: [`${item.action} `, item.target && { template: this.strong(), context: { $implicit: item.target } }],
    })),
  );
  protected readonly c = c;
}
