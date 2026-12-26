import { PackageStrokeIcon } from "@liteds/icons-react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Text } from "@/components/ui/text";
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
    <Box w="100%" maxW={880} gap={4}>
      <Box row align="start" gap={4} radius="card" bg="primarySubtle" p={5}>
        <Box row size={44} align="center" justify="center" radius="full" bg="primary" aria-hidden>
          <Icon as={PackageStrokeIcon} size={20} color="primaryFg" />
        </Box>
        <Box shrink>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.lead}
          </Text>
        </Box>
      </Box>
      <Box gap={4}>
        <Card>
          <Text variant="small" weight="semibold" role="heading">
            {content.route}
          </Text>
          <Timeline>
            {content.steps.map((step) => (
              <TimelineItem key={step.title} title={step.title} time={step.time} state={step.state} tone="blue">
                {"text" in step && step.text}
              </TimelineItem>
            ))}
          </Timeline>
        </Card>
        <Card gap={2}>
          <Text variant="small" weight="semibold" role="heading">
            {content.details}
          </Text>
          <KeyValueList items={[...content.facts]} />
          <Text variant="small" color="fgMuted" style={{ marginTop: 8 }}>
            {content.change}
          </Text>
          <Box gap={2}>
            <Button variant="secondary">{content.neighbor}</Button>
            <Button variant="ghost">{content.another}</Button>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
