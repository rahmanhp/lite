import { booleanAttribute, Component, input } from "@angular/core";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { dataDemo as c } from "@/content/data-demo";
import { COMPANY_ICONS } from "./shared";

@Component({
  selector: "app-timeline-demo",
  imports: [Timeline, TimelineItem],
  host: { class: "contents" },
  template: `
    @if (company()) {
      <div liteTimeline layout="split" class="mx-auto max-w-120">
        @for (item of c.timeline.company; track item.title; let i = $index) {
          <li liteTimelineItem [title]="item.title" [time]="item.time" [tone]="item.tone" [icon]="COMPANY_ICONS[i]">{{ item.text }}</li>
        }
      </div>
    } @else {
      <div liteTimeline class="mx-auto max-w-96">
        @for (item of c.timeline.order; track item.title) {
          <li liteTimelineItem [title]="item.title" [time]="item.time" [state]="item.state">{{ item.text }}</li>
        }
      </div>
    }
  `,
})
export class TimelineDemo {
  readonly company = input(false, { transform: booleanAttribute });
  protected readonly c = c;
  protected readonly COMPANY_ICONS = COMPANY_ICONS;
}
