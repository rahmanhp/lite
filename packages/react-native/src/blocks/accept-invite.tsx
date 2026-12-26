import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  from: "RH",
  title: "Rahman invited you to Lite Design",
  text: "Join as an Editor to work on projects and libraries with the team.",
  members: "Ana, Dina, Bima and 9 others are here",
  initials: ["AP", "DK", "BS"],
  more: "+9",
  join: "Join workspace",
  decline: "Decline",
  account: "You are signed in as ana@example.com.",
  change: "Use another account",
} as const;

/** Who invited you, to what and as what, who is already there, and one step to join. */
export function AcceptInvite() {
  return (
    <Card w="100%" maxW={420} align="center" gap={5} p={8}>
      <Avatar size={56} aria-hidden>
        <AvatarFallback>{content.from}</AvatarFallback>
      </Avatar>
      <Box gap={2}>
        <Text align="center" variant="h4">
          {content.title}
        </Text>
        <Text align="center" variant="small" color="fgMuted">
          {content.text}
        </Text>
      </Box>
      <Box align="center" gap={2}>
        <AvatarGroup aria-hidden>
          {content.initials.map((initials) => (
            <Avatar key={initials}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>{content.more}</AvatarGroupCount>
        </AvatarGroup>
        <Text align="center" variant="caption" color="fgMuted">
          {content.members}
        </Text>
      </Box>
      <Box w="100%" gap={2}>
        <Button>{content.join}</Button>
        <Button variant="ghost">{content.decline}</Button>
      </Box>
      <Text align="center" variant="caption" color="fgMuted">
        {content.account} <Link variant="caption">{content.change}</Link>
      </Text>
    </Card>
  );
}
