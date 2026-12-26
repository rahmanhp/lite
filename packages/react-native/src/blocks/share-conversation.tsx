import { CheckStrokeIcon, LinkStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  copy: "Copy link",
  copied: "Copied",
} as const;

/** A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. */
export function ShareConversation() {
  const [part, setPart] = useState("all");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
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
      <Box gap={1.5}>
        <Label>{content.access}</Label>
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
      </Box>
      <Box row wrap gap={2}>
        <Input
          editable={false}
          aria-label={content.linkLabel}
          value={content.link}
          onFocus={(event) => event.target.select()}
          style={{ flex: 1, minWidth: 160 }}
        />
        <Button
          onPress={async () => {
            await navigator.clipboard?.writeText(content.link);
            setCopied(true);
          }}
        >
          {copied ? <CheckStrokeIcon /> : <LinkStrokeIcon />}
          <Text aria-live="polite">{copied ? content.copied : content.copy}</Text>
        </Button>
      </Box>
    </Card>
  );
}
