import { ArrowUpCircleStrokeIcon, CheckStrokeIcon } from "@liteds/icons-react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Update to keep going",
  text: "This version no longer works with our servers. Your work is saved and will be here after the update.",
  versions: "Version 4.2 to 5.0",
  news: "What is new",
  items: ["Projects open twice as fast", "Comments on any file", "Fixes for lost connections"],
  update: "Update now",
  size: "38 MB, takes about a minute",
  help: "Trouble updating?",
  support: "Get help",
} as const;

/** When an old version has to stop: why, that work is safe, what is new, and one action. */
export function UpdateRequired() {
  return (
    <Card w="100%" maxW={420} gap={5} p={6}>
      <Box row size={48} align="center" justify="center" radius="card" bg="primarySubtle">
        <Icon as={ArrowUpCircleStrokeIcon} size={24} color="link" />
      </Box>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.text}
        </Text>
      </Box>
      <Box gap={3} radius="card" bg="surface" p={4}>
        <Box row wrap align="center" justify="between" gap={2}>
          <Text variant="small" weight="semibold" role="heading">
            {content.news}
          </Text>
          <Text variant="caption" color="fgMuted">
            {content.versions}
          </Text>
        </Box>
        <Box gap={2}>
          {content.items.map((item) => (
            <Box key={item} row align="center" gap={2}>
              <Icon as={CheckStrokeIcon} size={16} color="success" />
              <Text variant="small">{item}</Text>
            </Box>
          ))}
        </Box>
      </Box>
      <Box gap={2}>
        <Button>{content.update}</Button>
        <Text align="center" variant="caption" color="fgMuted">
          {content.size}
        </Text>
      </Box>
      <Text align="center" variant="caption" color="fgMuted">
        {content.help} <Link variant="caption">{content.support}</Link>
      </Text>
    </Card>
  );
}
