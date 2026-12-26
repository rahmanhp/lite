import { CheckStrokeIcon } from "@liteds/icons-react-native";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  popular: "Popular",
  perMonth: "/ month",
  plans: [
    {
      name: "Starter",
      price: "$0",
      monthly: true,
      text: "For personal projects",
      features: ["All components", "Figma kits", "Community support"],
      action: "Start free",
    },
    {
      name: "Team",
      price: "$12",
      monthly: true,
      text: "For growing teams",
      features: ["Everything in Starter", "Shared themes", "Priority support"],
      action: "Start trial",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      monthly: false,
      text: "For large companies",
      features: ["Everything in Team", "Custom tokens", "Onboarding help"],
      action: "Contact us",
    },
  ],
} as const;

/** Three plans with the same structure, the popular one highlighted. */
export function Pricing() {
  return (
    <Box w="100%">
      <Box gap={4}>
        {content.plans.map((plan) => {
          const popular = "popular" in plan && plan.popular;
          return (
            <Box key={plan.name}>
              <Card h="100%" gap={4} border={popular ? "primary" : undefined} /* TODO(port): border-2 */>
                <Box row align="center" justify="between" gap={2}>
                  <Text variant="body" weight="semibold" role="heading">
                    {plan.name}
                  </Text>
                  {popular && <Badge self="center">{content.popular}</Badge>}
                </Box>
                <Box>
                  <Text variant="h3" weight="semibold">
                    {plan.price}
                  </Text>
                  {plan.monthly && (
                    <Text variant="small" color="fgMuted">
                      {" "}
                      {content.perMonth}
                    </Text>
                  )}
                </Box>
                <Text variant="small" color="fgMuted">
                  {plan.text}
                </Text>
                <Box flex gap={2}>
                  {plan.features.map((feature) => (
                    <Box key={feature} row align="center" gap={2}>
                      <Icon as={CheckStrokeIcon} size={16} color="success" />
                      <Text variant="small">{feature}</Text>
                    </Box>
                  ))}
                </Box>
                <Button variant={popular ? "primary" : "secondary"}>{plan.action}</Button>
              </Card>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
