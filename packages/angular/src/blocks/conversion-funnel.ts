import { Component, computed, signal } from "@angular/core";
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

const COUNTS: Record<Device, number[]> = { all: PHONE.map((count, i) => count + COMPUTER[i]), phone: PHONE, computer: COMPUTER };

const number = new Intl.NumberFormat("en-US");

const percent = new Intl.NumberFormat("en-US", { style: "percent" });

/** Where people stop on the way to an order: the steps, the biggest loss in words, and phones next to computers. */
@Component({
  selector: "app-conversion-funnel",
  imports: [Alert, AlertDescription, AlertTitle, BarChart, FunnelChart, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="content.device"
          [value]="device()"
          (valueChange)="$event ? device.set($any($event)) : null"
        >
          @for (item of Object.entries(content.devices); track item[0]) {
            @let id = item[0]; @let label = item[1];
            <button liteToggleGroupItem [value]="id">{{ label }}</button>
          }
        </div>
      </div>
      <div liteAlert tone="warning">
        <p liteAlertTitle>{{ content.drop(content.steps[worst()], content.steps[worst() + 1]) }}</p>
        <div liteAlertDescription>
          {{ content.dropText(number.format(counts()[worst()] - counts()[worst() + 1]), percent.format(losses()[worst()])) }}
        </div>
      </div>
      <div class="grid items-start gap-4 @md:grid-cols-2">
        <figure
          liteFunnelChart
          class="max-w-none"
          [title]="content.funnel"
          [data]="content.steps.map((label, i) => ({ label: label, value: counts()[i] }))"
        ></figure>
        <figure
          liteBarChart
          class="max-w-none"
          [title]="content.compare"
          [description]="content.compareNote"
          [format]="{ style: 'percent' }"
          [series]="[content.devices.phone, content.devices.computer]"
          [data]="content.steps.slice(1).map((label, i) => ({ label: label, values: [PHONE[i + 1] / PHONE[i], COMPUTER[i + 1] / COMPUTER[i]] }))"
        ></figure>
      </div>
    </div>
  `,
})
export class ConversionFunnel {
  protected readonly device = signal<Device>("all");
  protected readonly counts = computed(() => COUNTS[this.device()]);
  protected readonly losses = computed(() =>
    this.counts()
      .slice(1)
      .map((count, i) => (this.counts()[i] - count) / this.counts()[i]),
  );
  protected readonly worst = computed(() => this.losses().indexOf(Math.max(...this.losses())));
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly number = number;
  protected readonly percent = percent;
  protected readonly PHONE = PHONE;
  protected readonly COMPUTER = COMPUTER;
}
