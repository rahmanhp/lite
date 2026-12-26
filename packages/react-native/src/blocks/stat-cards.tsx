import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  label: "Key numbers",
  items: [
    { label: "Visitors", value: "24,580", change: "+12.4%", up: true },
    { label: "Sign-ups", value: "1,204", change: "+8.1%", up: true },
    { label: "Conversion", value: "4.9%", change: "−0.6%", up: false },
    { label: "Revenue", value: "$18,240", change: "+21.0%", up: true },
  ],
} as const;

/** Four key numbers, each with its change: one column on phones, two on tablets, four on wide screens. */
export function StatCards() {
  return (
    <Box w="100%" aria-label={content.label}>
      <Box gap={4} cols={2}>
        {content.items.map((item) => (
          <Card key={item.label} gap={2}>
            <Text variant="small" color="fgMuted">
              {item.label}
            </Text>
            <Box align="start" gap={2}>
              <Text variant="h3" weight="semibold">
                {item.value}
              </Text>
              <Badge variant={item.up ? "success" : "danger"}>{item.change}</Badge>
            </Box>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
