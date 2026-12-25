import { PackageStrokeIcon } from "@liteds/icons-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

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

/** Where a parcel is: the time first, then its way so far, and what people can still change. */
export function OrderTracking() {
  return (
    <div className="flex w-full max-w-220 flex-col gap-4 @container">
      <div className="flex items-start gap-4 rounded-lg bg-primary-subtle p-5">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg">
          <PackageStrokeIcon className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
        </div>
      </div>
      <div className="grid items-start gap-4 @min-[34rem]:grid-cols-2">
        <Card>
          <h3 className="text-small font-semibold">{content.route}</h3>
          <Timeline>
            {content.steps.map((step) => (
              <TimelineItem key={step.title} title={step.title} time={step.time} state={step.state} tone="blue">
                {"text" in step && step.text}
              </TimelineItem>
            ))}
          </Timeline>
        </Card>
        <Card className="gap-2">
          <h3 className="text-small font-semibold">{content.details}</h3>
          <KeyValueList items={[...content.facts]} />
          <p className="mt-2 text-small text-fg-muted">{content.change}</p>
          <div className="flex flex-col gap-2">
            <Button variant="secondary">{content.neighbor}</Button>
            <Button variant="ghost">{content.another}</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
