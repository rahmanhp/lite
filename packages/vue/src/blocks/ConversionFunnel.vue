<script setup lang="ts">
import { computed, ref } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BarChart } from "@/components/ui/bar-chart";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Example content: replace it with your own. */
const content = {
  title: "Checkout",
  lead: "From cart to paid order, last 30 days",
  device: "Device",
  devices: { all: "All", phone: "Phone", computer: "Computer" },
  funnel: "People at every step",
  compare: "Finished each step",
  compareNote: "Share of people who went on from the step before",
  drop: (from: string, to: string) => `Most people leave between ${from} and ${to}`,
  dropText: (count: string, share: string) => `${count} people stopped here, ${share} of those who got this far.`,
  steps: ["Cart", "Address", "Delivery", "Payment", "Order"],
} as const;

type Device = keyof typeof content.devices;

const PHONE = [2900, 2210, 1890, 1460, 930];

const COMPUTER = [1640, 1420, 1310, 1190, 1060];

const COUNTS: Record<Device, number[]> = { all: PHONE.map((count, i) => count + COMPUTER[i]!), phone: PHONE, computer: COMPUTER };

const number = new Intl.NumberFormat("en-US");

const percent = new Intl.NumberFormat("en-US", { style: "percent" });

/** Where people stop on the way to an order: the steps, the biggest loss in words, and phones next to computers. */

const device = ref<Device>("all");
const counts = computed(() => COUNTS[device.value]);
const losses = computed(() => counts.value.slice(1).map((count, i) => (counts.value[i]! - count) / counts.value[i]!));
const worst = computed(() => losses.value.indexOf(Math.max(...losses.value)));
</script>

<template>
  <div class="flex w-full max-w-240 flex-col gap-4 @container">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <ToggleGroup
        type="single"
        size="sm"
        :aria-label="content.device"
        :model-value="device"
        @update:model-value="$event && (device = $event as Device)"
      >
        <ToggleGroupItem v-for="[id, label] in Object.entries(content.devices)" :key="id" :value="id">{{ label }}</ToggleGroupItem>
      </ToggleGroup>
    </div>
    <Alert tone="warning">
      <AlertTitle>{{ content.drop(content.steps[worst]!, content.steps[worst + 1]!) }}</AlertTitle>
      <AlertDescription>
        {{ content.dropText(number.format(counts[worst]! - counts[worst + 1]!), percent.format(losses[worst]!)) }}
      </AlertDescription>
    </Alert>
    <div class="grid items-start gap-4 @md:grid-cols-2">
      <FunnelChart class="max-w-none" :title="content.funnel" :data="content.steps.map((label, i) => ({ label, value: counts[i]! }))" />
      <BarChart
        class="max-w-none"
        :title="content.compare"
        :description="content.compareNote"
        :format="{ style: 'percent' }"
        :series="[content.devices.phone, content.devices.computer]"
        :data="content.steps.slice(1).map((label, i) => ({ label, values: [PHONE[i + 1]! / PHONE[i]!, COMPUTER[i + 1]! / COMPUTER[i]!] }))"
      />
    </div>
  </div>
</template>
