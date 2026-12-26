import { Component } from "@angular/core";
import { packageStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Arrives today, 14:00 to 15:00",
  lead: "The driver is four stops away.",
  route: "Way of the parcel",
  steps: [
    { title: "Order placed", time: "Mon, 9:12", state: "done", text: "We sent the receipt by email." },
    { title: "Packed", time: "Mon, 15:40", state: "done", text: "Three items in one box." },
    { title: "With the driver", time: "Today, 8:05", state: "current", text: "Left the center in Bandung." },
    { title: "At your door", time: "14:00 to 15:00", state: "upcoming" },
  ],
  details: "Delivery",
  facts: [
    { label: "Order number", value: "10482", copy: "10482" },
    { label: "Address", value: "Jl. Melati 12, Bandung" },
    { label: "Note for the driver", value: "Ring twice" },
    { label: "Parcel", value: "1 box, 4.2 kg" },
  ],
  change: "Not home? You can still change this until 13:00.",
  neighbor: "Leave it with a neighbor",
  another: "Choose another day",
} as const;

@Component({
  selector: "app-order-tracking",
  imports: [Button, Card, Icon, KeyValueList, Timeline, TimelineItem],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-220 flex-col gap-4 @container">
      <div class="flex items-start gap-4 rounded-lg bg-primary-subtle p-5">
        <span aria-hidden="true" class="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg">
          <svg [liteIcon]="packageStrokeIcon" class="size-5"></svg>
        </span>
        <div class="min-w-0">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
      </div>
      <div class="grid items-start gap-4 @min-[34rem]:grid-cols-2">
        <div liteCard>
          <h3 class="text-small font-semibold">{{ content.route }}</h3>
          <div liteTimeline>
            @for (step of content.steps; track step.title) {
              <li liteTimelineItem [title]="step.title" [time]="step.time" [state]="step.state" tone="blue">
                @if ("text" in step) {
                  {{ step.text }}
                }
              </li>
            }
          </div>
        </div>
        <div liteCard class="gap-2">
          <h3 class="text-small font-semibold">{{ content.details }}</h3>
          <div liteKeyValueList [items]="[...content.facts]"></div>
          <p class="mt-2 text-small text-fg-muted">{{ content.change }}</p>
          <div class="flex flex-col gap-2">
            <button liteButton variant="secondary">{{ content.neighbor }}</button>
            <button liteButton variant="ghost">{{ content.another }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class OrderTracking {
  protected readonly packageStrokeIcon = packageStrokeIcon;
  protected readonly content = content;
}
