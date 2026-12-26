import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  code: "404",
  title: "This page does not exist",
  text: "The link may be old or mistyped.",
  home: "Go home",
  support: "Contact support",
} as const;

/** A page for links that lead nowhere: what happened in plain words, and a way back. */
export function NotFound() {
  return (
    <Box w="100%" align="center" gap={3} py={10}>
      <Text align="center" variant="display" weight="semibold" color="fgMuted">
        {content.code}
      </Text>
      <Text align="center" variant="h3">
        {content.title}
      </Text>
      <Text align="center" variant="body" color="fgMuted">
        {content.text}
      </Text>
      <Box row mt={2} wrap align="center" justify="center" gap={4}>
        <Button>{content.home}</Button>
        <Link variant="small">{content.support}</Link>
      </Box>
    </Box>
  );
}
