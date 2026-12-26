import { CheckStrokeIcon } from "@liteds/icons-react-native";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Choose a plan",
  lead: "Start free and change it whenever you like.",
  recommended: "Recommended",
  perMonth: "/ month",
  plans: [
    { name: "Free", price: "$0", features: ["3 files", "Personal library", "Community help"], action: "Start free", recommended: false },
    {
      name: "Team",
      price: "$12",
      features: ["Unlimited files", "Shared libraries", "Priority help"],
      action: "Choose Team",
      recommended: true,
    },
  ],
} as const;

/** Two plans side by side during setup, with one marked as recommended and a short list to compare. */
export function ChoosePlan() {
  return (
    <Box w="100%" maxW={640}>
      <Box gap={1}>
        <Text align="center" variant="h4">
          {content.title}
        </Text>
        <Text align="center" variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box mt={6} gap={4}>
        {content.plans.map((plan) => (
          <Box key={plan.name}>
            <Card
              h="100%"
              gap={4}
              border={plan.recommended ? "primary" : undefined} /* TODO(port): ring-1 */ /* TODO(port): ring-primary */
            >
              <Box row minH={24} align="center" justify="between" gap={2}>
                <Text variant="body" weight="semibold" role="heading">
                  {plan.name}
                </Text>
                {plan.recommended && <Badge self="center">{content.recommended}</Badge>}
              </Box>
              <Text>
                <Text variant="h3" weight="semibold">
                  {plan.price}
                </Text>
                <Text variant="small" color="fgMuted">
                  {" "}
                  {content.perMonth}
                </Text>
              </Text>
              <Separator />
              <Box flex gap={2}>
                {plan.features.map((feature) => (
                  <Box key={feature} row align="center" gap={2}>
                    <Icon as={CheckStrokeIcon} size={16} color="success" />
                    <Text variant="small">{feature}</Text>
                  </Box>
                ))}
              </Box>
              <Button variant={plan.recommended ? "primary" : "secondary"}>{plan.action}</Button>
            </Card>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
