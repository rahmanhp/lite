import { Component } from "@angular/core";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

@Component({
  selector: "app-example",
  imports: [Timeline, TimelineItem],
  template: `
    <div liteTimeline>
      <li liteTimelineItem title="Packed" time="Mon 15:40">Three items in one box.</li>
      <li liteTimelineItem title="On its way" time="Tue 8:05" state="current"></li>
      <li liteTimelineItem title="Delivered" state="upcoming"></li>
    </div>
  `,
})
export class Example {}
