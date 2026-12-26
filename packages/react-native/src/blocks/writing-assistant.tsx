import { SparkleStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { RichTextEditor, richTextStyles } from "@/components/ui/rich-text-editor";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Text } from "@/components/ui/text";
import { TypingIndicator } from "@/components/ui/typing-indicator";

/** Example content: replace it with your own. */
const content = {
  title: "Invitation to the open day",
  text: "Text",
  start:
    "<p>Hello everyone,</p><p>We would like to take this opportunity to inform you that our studio is going to be opening its doors to visitors on 16 January, from 10:00 until 16:00.</p><p>It would be really very nice if you could come.</p>",
  ask: "Help me with this text",
  /** The example answers with fixed texts. Ask your model here instead. */
  helps: {
    Shorter:
      "<p>Hello everyone,</p><p>Our studio is open to visitors on <strong>16 January, 10:00 to 16:00</strong>.</p><p>Come and see us!</p>",
    Friendlier:
      "<p>Hi all!</p><p>On <strong>16 January</strong> we open the doors of our studio, and we would love to show you around. Drop by any time between 10:00 and 16:00.</p><p>See you there?</p>",
    "Add a list":
      "<p>Hello everyone,</p><p>Our studio is open on <strong>16 January</strong>.</p><ul><li><p>10:00 to 16:00, come when you like</p></li><li><p>Meet the team and try the tools</p></li><li><p>Take a print home</p></li></ul>",
  } as Record<string, string>,
  writing: "Writing",
  suggestion: (help: string) => `Suggestion: ${help.toLowerCase()}`,
  use: "Use this",
  drop: "Keep mine",
  used: "Your text was replaced.",
  undo: "Undo",
};

/** A text with help beside it: the assistant writes a suggestion under it, and nothing changes until people say so. */
export function WritingAssistant() {
  const [text, setText] = useState(content.start);
  const [before, setBefore] = useState<string | null>(null);
  const [help, setHelp] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!help || ready) return;
    const timer = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(timer);
  }, [help, ready]);

  const close = () => {
    setHelp(null);
    setReady(false);
  };
  return (
    <Box w="100%" maxW={640} gap={4}>
      <Text variant="h5">{content.title}</Text>
      <RichTextEditor aria-label={content.text} value={text} onValueChange={setText} />
      <Box row wrap align="center" gapX={3} gapY={2}>
        <Box row align="center" gap={1.5} shrink>
          <Icon as={SparkleStrokeIcon} size={16} color="link" />
          <Text variant="small" color="fgMuted">
            {content.ask}
          </Text>
        </Box>
        <Suggestions aria-label={content.ask}>
          {Object.keys(content.helps).map((name) => (
            <Suggestion
              key={name}
              bg="bg"
              onSelect={() => {
                setHelp(name);
                setReady(false);
                setBefore(null);
              }}
            >
              {name}
            </Suggestion>
          ))}
        </Suggestions>
      </Box>
      {help && (
        <Box radius="card" border bg="bg" aria-label={content.suggestion(help)}>
          {ready ? (
            <>
              <Box px={4} pt={4} aria-live="polite">
                <Text variant="caption" weight="medium" color="fgMuted">
                  {content.suggestion(help)}
                </Text>
              </Box>
              <Box p={4} dangerouslySetInnerHTML={{ __html: content.helps[help] }} /* TODO(port): richTextStyles */></Box>
              <Box row justify="end" gap={2} borderTop p={3}>
                <Button size="sm" variant="ghost" onPress={close}>
                  {content.drop}
                </Button>
                <Button
                  size="sm"
                  onPress={() => {
                    setBefore(text);
                    setText(content.helps[help]);
                    close();
                  }}
                >
                  {content.use}
                </Button>
              </Box>
            </>
          ) : (
            <Box p={4}>
              <TypingIndicator label={content.writing} />
            </Box>
          )}
        </Box>
      )}
      {before !== null && (
        <Box row align="center" gap={2} aria-live="polite">
          <Text variant="small" color="fgMuted">
            {content.used}
          </Text>
          <Button
            size="sm"
            variant="ghost"
            onPress={() => {
              setText(before);
              setBefore(null);
            }}
          >
            {content.undo}
          </Button>
        </Box>
      )}
    </Box>
  );
}
