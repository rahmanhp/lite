import { CancelStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Conversation } from "@/components/ui/conversation";
import { IconButton } from "@/components/ui/icon-button";
import { Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Text } from "@/components/ui/text";
import { TypingIndicator } from "@/components/ui/typing-indicator";

/** Example content: replace it with your own. */
const content = {
  title: "Q3 report",
  text: [
    "Revenue grew 12% compared with the second quarter, mostly from teams that moved to the yearly plan.",
    "Support answered faster: the first reply now takes 2 hours, down from 5. The number of questions stayed the same.",
    "Next quarter we focus on the first week after sign-up, where one in three new teams still stops.",
  ],
  open: "Ask about this page",
  panel: "Assistant",
  close: "Close assistant",
  welcome: "Ask about this page",
  suggestionsLabel: "Suggestions",
  suggestions: ["Summarize it", "What needs attention?"],
  thinking: "Reading the page",
  reply: "Revenue is up 12% and support answers faster. The weak spot is the first week: one in three new teams stops there.",
} as const;

/** An assistant beside the page it talks about. It opens on demand and covers the page on narrow screens. */
export function AssistantPanel() {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<{ from: "user" | "assistant"; text: string }[]>([]);
  const [thinking, setThinking] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  // The example answers after a moment. Call your model here instead.
  useEffect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => {
      setTurns((all) => [...all, { from: "assistant", text: content.reply }]);
      setThinking(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [thinking]);
  const send = (text: string) => {
    if (thinking) return;
    setTurns([...turns, { from: "user", text }]);
    setThinking(true);
    setDraft("");
  };
  return (
    <Box w="100%">
      <Box row h={480} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box flex gap={4} p={4}>
          <Box row wrap align="center" justify="between" gap={3}>
            <Text variant="h4">{content.title}</Text>
            <Button ref={opener} size="sm" variant="secondary" aria-expanded={open} onPress={() => setOpen(!open)}>
              <SparkleStrokeIcon />
              {content.open}
            </Button>
          </Box>
          {content.text.map((text) => (
            <Text key={text} variant="small" color="fgMuted">
              {text}
            </Text>
          ))}
        </Box>
        {open && (
          <Box bg="bg" shrink aria-label={content.panel} style={{ position: "absolute", inset: 0 }}>
            <Box row h={48} align="center" justify="between" gap={2} borderBottom pr={2} pl={4}>
              <Text variant="small" weight="semibold" role="heading">
                {content.panel}
              </Text>
              <IconButton
                size="sm"
                aria-label={content.close}
                onPress={() => {
                  setOpen(false);
                  opener.current?.focus();
                }}
              >
                <CancelStrokeIcon />
              </IconButton>
            </Box>
            <Conversation
              flex
              empty={
                <>
                  <Box>
                    <Text variant="small" weight="medium">
                      {content.welcome}
                    </Text>
                  </Box>
                  <Suggestions justify="center" aria-label={content.suggestionsLabel}>
                    {content.suggestions.map((text) => (
                      <Suggestion key={text} onSelect={send}>
                        {text}
                      </Suggestion>
                    ))}
                  </Suggestions>
                </>
              }
            >
              {turns.map((turn, i) => (
                <Message key={i} from={turn.from}>
                  {turn.text}
                </Message>
              ))}
              {thinking && (
                <Message key={"thinking"} status="writing">
                  <TypingIndicator label={content.thinking} />
                </Message>
              )}
            </Conversation>
            <Box p={3} pt={0}>
              <PromptInput
                value={draft}
                onValueChange={setDraft}
                status={thinking ? "writing" : "ready"}
                onSend={() => send(draft.trim())}
                onStop={() => setThinking(false)}
              />
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
