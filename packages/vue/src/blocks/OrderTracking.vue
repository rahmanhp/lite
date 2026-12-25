<script setup lang="ts">
import { PackageStrokeIcon } from "@liteds/icons-vue";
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
</script>

<template>
  <div class="flex w-full max-w-220 flex-col gap-4 @container">
    <div class="flex items-start gap-4 rounded-lg bg-primary-subtle p-5">
      <span aria-hidden="true" class="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg">
        <PackageStrokeIcon class="size-5" />
      </span>
      <div class="min-w-0">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
    </div>
    <div class="grid items-start gap-4 @min-[34rem]:grid-cols-2">
      <Card>
        <h3 class="text-small font-semibold">{{ content.route }}</h3>
        <Timeline>
          <TimelineItem
            v-for="step in content.steps"
            :key="step.title"
            :title="step.title"
            :time="step.time"
            :state="step.state"
            tone="blue"
          >
            <template v-if="'text' in step">{{ step.text }}</template>
          </TimelineItem>
        </Timeline>
      </Card>
      <Card class="gap-2">
        <h3 class="text-small font-semibold">{{ content.details }}</h3>
        <KeyValueList :items="[...content.facts]" />
        <p class="mt-2 text-small text-fg-muted">{{ content.change }}</p>
        <div class="flex flex-col gap-2">
          <Button variant="secondary">{{ content.neighbor }}</Button>
          <Button variant="ghost">{{ content.another }}</Button>
        </div>
      </Card>
    </div>
  </div>
</template>
