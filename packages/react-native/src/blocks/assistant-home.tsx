import { ChatCircleTextStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Link } from "@/components/ui/link";
import { Pressable } from "@/components/ui/pressable";
import { PromptInput, type PromptFile } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Good morning, Ana",
  lead: "Ask a question, or pick up where you left off.",
  suggestionsLabel: "Quick actions",
  suggestions: [
    { label: "Summarize a file", prompt: "Summarize this file in five points: " },
    { label: "Draft an email", prompt: "Draft a short email to " },
    { label: "Plan my week", prompt: "Plan my week around these goals: " },
    { label: "Explain a number", prompt: "Explain why this number changed: " },
  ],
  sent: (text: string) => `Sent: “${text}”`,
  recent: "Recent",
  all: "See all",
  chats: [
    { title: "Launch week plan", text: "Post one picture and one line on Monday.", time: "9:12" },
    { title: "Names for the new plan", text: "Team is the clearest of the three.", time: "Yesterday" },
    { title: "Survey questions", text: "Ask one thing: what made you decide today?", time: "Sunday" },
  ],
} as const;

/** Where a chat starts: the field first, quick actions that fill it, and the last conversations. */
export function AssistantHome() {
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<PromptFile[]>([]);
  const [sent, setSent] = useState("");
  return (
    <Box w="100%" maxW={640}>
      <Box gap={1}>
        <Text align="center" variant="h3">
          {content.title}
        </Text>
        <Text align="center" variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <PromptInput
        value={draft}
        onValueChange={(text) => {
          setDraft(text);
          setSent("");
        }}
        files={files}
        onFilesChange={setFiles}
        message={sent}
        onSend={() => {
          setSent(content.sent(draft.trim() || files.map((file) => file.name).join(", ")));
          setDraft("");
          setFiles([]);
        }}
        style={{ marginTop: 24 }}
      />
      <Suggestions mt={3} justify="center" aria-label={content.suggestionsLabel}>
        {content.suggestions.map((suggestion) => (
          <Suggestion
            key={suggestion.label}
            bg="bg"
            value={suggestion.prompt}
            onSelect={(prompt) => {
              setDraft(prompt);
              setSent("");
            }}
          >
            {suggestion.label}
          </Suggestion>
        ))}
      </Suggestions>
      <Box mt={10}>
        <Box row align="center" justify="between" gap={3}>
          <Text variant="small" weight="semibold" role="heading">
            {content.recent}
          </Text>
          <Link variant="small">{content.all}</Link>
        </Box>
        <Box mt={3} gap={3}>
          {content.chats.map((chat) => (
            <Box key={chat.title}>
              <Pressable h="100%" gap={2} radius="card" border bg="bg" p={4}>
                <Box row align="center" justify="between" gap={2}>
                  <Icon as={ChatCircleTextStrokeIcon} size={16} color="fgMuted" />
                  <Text variant="caption" color="fgMuted">
                    {chat.time}
                  </Text>
                </Box>
                <Text variant="small" weight="medium">
                  {chat.title}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {chat.text}
                </Text>
              </Pressable>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
