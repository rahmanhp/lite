import { CheckCircleStrokeIcon, LockStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  title: "You need access",
  text: "“Brand refresh” is only open to the people on the project.",
  initials: "RH",
  owner: "Rahman Haryanto",
  ownerText: "Owner, can give you access",
  note: "Note",
  placeholder: "Say why you need it (optional)",
  request: "Request access",
  sent: "Request sent",
  sentText: "Rahman gets an email now. We will tell you when there is an answer.",
  account: "Signed in as ana@example.com.",
  change: "Use another account",
} as const;

/** A page people cannot open yet: why, who can change it, and a request with a note. */
export function AccessDenied() {
  const [sent, setSent] = useState(false);
  return (
    <Card w="100%" maxW={420} gap={5} p={6}>
      <Box row size={40} align="center" justify="center" radius="card" bg="muted">
        <Icon as={LockStrokeIcon} size={20} color="fgMuted" />
      </Box>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.text}
        </Text>
      </Box>
      <Box row align="center" gap={3}>
        <Avatar aria-hidden>
          <AvatarFallback>{content.initials}</AvatarFallback>
        </Avatar>
        <Box shrink>
          <Text variant="small" weight="medium">
            {content.owner}
          </Text>
          <Text variant="caption" color="fgMuted">
            {content.ownerText}
          </Text>
        </Box>
      </Box>
      {!sent && (
        <Box gap={4}>
          <Field>
            <FieldLabel>{content.note}</FieldLabel>
            <FieldControl>
              <Textarea rows={3} placeholder={content.placeholder} />
            </FieldControl>
          </Field>
          <Button
            onPress={() => {
              setSent(true);
            }}
          >
            {content.request}
          </Button>
        </Box>
      )}
      <Box aria-live="polite">
        {sent && (
          <Box row gap={3} radius="card" bg="successSubtle" p={4}>
            <Icon as={CheckCircleStrokeIcon} size={18} color="success" />
            <Box shrink>
              <Text variant="small" weight="semibold">
                {content.sent}
              </Text>
              <Text variant="small" color="fgMuted">
                {content.sentText}
              </Text>
            </Box>
          </Box>
        )}
      </Box>
      <Text variant="caption" color="fgMuted">
        {content.account} <Link variant="caption">{content.change}</Link>
      </Text>
    </Card>
  );
}
