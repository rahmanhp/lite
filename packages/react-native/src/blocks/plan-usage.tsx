import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { UsageMeter } from "@/components/ui/usage-meter";

/** Example content: replace it with your own. */
const content = {
  plan: "Team",
  current: "Your plan",
  price: "$96 a month",
  detail: "8 people, $12 each. Next payment on 12 January 2027.",
  change: "Change plan",
  cancel: "Cancel plan",
  usage: "Used this month",
  usageNote: "The counts start again on 1 January.",
  storage: {
    label: "Storage",
    used: 212,
    limit: 500,
    parts: [
      { label: "Files", value: 148 },
      { label: "Backups", value: 64 },
    ],
  },
  seats: { label: "People", used: 8, limit: 10, note: "Two more people fit in this plan.", action: "Invite" },
  exports: { label: "Exports", used: 100, limit: 100, note: "Exports are used up until 1 January.", action: "Get more" },
  next: "Business gives you more room",
  nextText: "2 TB of storage, no limit on exports and single sign-on, for $18 per person.",
  compare: "Compare plans",
};

/** The plan, its price and the next payment, with everything that has a limit under it. */
export function PlanUsage() {
  return (
    <Box w="100%" maxW={800} gap={4}>
      <Card wrap align="start" justify="between" gap={4}>
        <Box>
          <Box row align="center" gap={2}>
            <Text variant="h4" weight="semibold">
              {content.plan}
            </Text>
            <Badge self="center">{content.current}</Badge>
          </Box>
          <Text variant="body" weight="medium" style={{ marginTop: 4 }}>
            {content.price}
          </Text>
          <Text variant="small" color="fgMuted">
            {content.detail}
          </Text>
        </Box>
        <Box row wrap gap={2}>
          <Button variant="secondary">{content.change}</Button>
          <Button variant="ghost">{content.cancel}</Button>
        </Box>
      </Card>
      <Card gap={6}>
        <Box>
          <Text variant="body" weight="semibold" role="heading">
            {content.usage}
          </Text>
          <Text variant="small" color="fgMuted">
            {content.usageNote}
          </Text>
        </Box>
        <UsageMeter
          label={content.storage.label}
          used={content.storage.used}
          limit={content.storage.limit}
          format={(value) => `${value} GB`}
          parts={content.storage.parts}
        />
        {[content.seats, content.exports].map((item) => (
          <UsageMeter
            key={item.label}
            label={item.label}
            used={item.used}
            limit={item.limit}
            note={item.note}
            action={
              <Button size="sm" variant="secondary">
                {item.action}
              </Button>
            }
          />
        ))}
      </Card>
      <Box row wrap align="center" justify="between" gap={4} radius="card" bg="primarySubtle" p={5}>
        <Box flex /* TODO(port): basis-65 */>
          <Text variant="body" weight="semibold" role="heading">
            {content.next}
          </Text>
          <Text variant="small" color="fgMuted">
            {content.nextText}
          </Text>
        </Box>
        <Button>{content.compare}</Button>
      </Box>
    </Box>
  );
}
