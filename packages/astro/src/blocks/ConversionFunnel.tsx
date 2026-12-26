/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert/preact";
import { BarChart } from "@/components/ui/bar-chart/preact";
import { FunnelChart } from "@/components/ui/funnel-chart/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";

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
export function ConversionFunnel() {
  const [device, setDevice] = useState<Device>("all");
  const counts = COUNTS[device];
  const losses = counts.slice(1).map((count, i) => (counts[i] - count) / counts[i]);
  const worst = losses.indexOf(Math.max(...losses));
  return (
    <div className="flex w-full max-w-240 flex-col gap-4 @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h4 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
        </div>
        <ToggleGroup type="single" size="sm" aria-label={content.device} value={device} onValueChange={(value) => value && setDevice(value as Device)}>
          {Object.entries(content.devices).map(([id, label]) => (
            <ToggleGroupItem key={id} value={id}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <Alert tone="warning">
        <AlertTitle>{content.drop(content.steps[worst], content.steps[worst + 1])}</AlertTitle>
        <AlertDescription>{content.dropText(number.format(counts[worst] - counts[worst + 1]), percent.format(losses[worst]))}</AlertDescription>
      </Alert>
      <div className="grid items-start gap-4 @md:grid-cols-2">
        <FunnelChart className="max-w-none" title={content.funnel} data={content.steps.map((label, i) => ({ label, value: counts[i] }))} />
        <BarChart
          className="max-w-none"
          title={content.compare}
          description={content.compareNote}
          format={{ style: "percent" }}
          series={[content.devices.phone, content.devices.computer]}
          data={content.steps.slice(1).map((label, i) => ({ label, values: [PHONE[i + 1] / PHONE[i], COMPUTER[i + 1] / COMPUTER[i]] }))}
        />
      </div>
    </div>
  );
}
