import { ShareStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Share } from "react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { Field, FieldLabel } from "@/components/ui/field";
import { Message } from "@/components/ui/message";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Share this chat",
  lead: "People see a copy as it is now. New messages stay private.",
  part: "What to share",
  parts: { all: "The whole chat", last: "Only the last answer" },
  access: "Who can open it",
  accesses: { team: "People in Lite Design", link: "Anyone with the link" },
  preview: "Preview",
  turns: [
    { from: "user", text: "Give me three names for our team plan." },
    { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
  ],
  linkLabel: "Link",
  link: "https://lite.design/share/8f2a41c7",
  send: "Share link",
} as const;

/** A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. */
export function ShareConversation() {
  const [part, setPart] = useState("all");
  return (
    <Card w="100%" maxW={480} gap={5} p={6}>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box gap={2}>
        <Text variant="small" weight="medium">
          {content.part}
        </Text>
        <RadioGroup value={part} onValueChange={setPart}>
          {Object.entries(content.parts).map(([value, label]) => (
            <RadioGroupItem key={value} value={value}>
              {label}
            </RadioGroupItem>
          ))}
        </RadioGroup>
      </Box>
      <Box gap={4} radius="card" border p={4} aria-label={content.preview}>
        {content.turns
          .filter((turn) => part === "all" || turn.from === "assistant")
          .map((turn) => (
            <Message key={turn.from} from={turn.from}>
              {turn.text}
            </Message>
          ))}
      </Box>
      <Field gap={1.5}>
        <FieldLabel>{content.access}</FieldLabel>
        <Select defaultValue="team">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(content.accesses).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Box gap={2}>
        <CopyField aria-label={content.linkLabel} value={content.link} />
        <Button onPress={() => Share.share({ message: content.link })}>
          <ShareStrokeIcon /> {content.send}
        </Button>
      </Box>
    </Card>
  );
}
