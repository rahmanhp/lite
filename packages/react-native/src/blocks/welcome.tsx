import { SparkleStrokeIcon } from "@liteds/icons-react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Welcome to Lite, Rahman",
  lead: "Set up your workspace in three short steps. You can change everything later.",
  skip: "Skip for now",
  start: "Get started",
} as const;

/** The first screen after sign-up: one sentence about what comes next, and a way to skip it. */
export function Welcome() {
  return (
    <Card w="100%" maxW={480} align="center" gap={5} p={8}>
      <Box row size={48} align="center" justify="center" radius="card" bg="muted">
        <Icon as={SparkleStrokeIcon} size={24} color="link" />
      </Box>
      <Box gap={2}>
        <Text align="center" variant="h4">
          {content.title}
        </Text>
        <Text align="center" variant="body" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box row wrap justify="center" gap={3}>
        <Button variant="ghost">{content.skip}</Button>
        <Button>{content.start}</Button>
      </Box>
    </Card>
  );
}
