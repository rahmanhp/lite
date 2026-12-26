import { Component } from "@angular/core";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Link } from "@/components/ui/link";

@Component({
  selector: "app-example",
  imports: [ActivityFeed, Link],
  template: `
    <div liteActivityFeed [items]="[{ id: '1', person: ayu, action: ['commented on ', planLink], time: '9:41 AM', day: 'Today' }]"></div>
    <ng-template #planLink><a liteLink href="/plan">Launch plan</a></ng-template>
  `,
})
export class Example {}
