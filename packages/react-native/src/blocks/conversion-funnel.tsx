import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BarChart } from "@/components/ui/bar-chart";
import { Box } from "@/components/ui/box";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { Text } from "@/components/ui/text";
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
export function ConversionFunnel() {
  const [device, setDevice] = useState<Device>("all");
  const counts = COUNTS[device];
  const losses = counts.slice(1).map((count, i) => (counts[i] - count) / counts[i]);
  const worst = losses.indexOf(Math.max(...losses));
  return (
    <Box w="100%" maxW={960} gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h4">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.lead}
          </Text>
        </Box>
        <ToggleGroup size="sm" aria-label={content.device} value={device} onValueChange={(value) => value && setDevice(value as Device)}>
          {Object.entries(content.devices).map(([id, label]) => (
            <ToggleGroupItem key={id} value={id}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Box>
      <Alert tone="warning">
        <AlertTitle>{content.drop(content.steps[worst], content.steps[worst + 1])}</AlertTitle>
        <AlertDescription>
          {content.dropText(number.format(counts[worst] - counts[worst + 1]), percent.format(losses[worst]))}
        </AlertDescription>
      </Alert>
      <Box gap={4}>
        <FunnelChart title={content.funnel} data={content.steps.map((label, i) => ({ label, value: counts[i] }))} />
        <BarChart
          title={content.compare}
          description={content.compareNote}
          format={{ style: "percent" }}
          series={[content.devices.phone, content.devices.computer]}
          data={content.steps.slice(1).map((label, i) => ({ label, values: [PHONE[i + 1] / PHONE[i], COMPUTER[i + 1] / COMPUTER[i]] }))}
        />
      </Box>
    </Box>
  );
}
