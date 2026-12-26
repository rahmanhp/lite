import { TrashStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Memory",
  lead: "What the assistant remembers about you between chats.",
  use: "Use memory",
  useText: "Turn it off to start every chat fresh. Nothing is deleted.",
  list: "Memories",
  memories: [
    { id: 1, text: "Writes in Bahasa Indonesia with the team, in English for the site.", from: "From “Launch week plan”" },
    { id: 2, text: "Prefers short answers with the conclusion first.", from: "From “Survey questions”" },
    { id: 3, text: "Works on the Lite design system.", from: "Added by you" },
  ],
  added: "Added by you",
  forget: (text: string) => `Forget: ${text}`,
  forgotten: "Memory removed.",
  undo: "Undo",
  empty: "Nothing remembered yet.",
  field: "Something to remember",
  placeholder: "Something to remember",
  add: "Add",
} as const;
type Memory = { id: number; text: string; from: string };

/** Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off. */
export function AssistantMemory() {
  const [memories, setMemories] = useState<Memory[]>([...content.memories]);
  const [before, setBefore] = useState<Memory[] | null>(null);
  const [draft, setDraft] = useState("");
  const next = useRef(content.memories.length + 1);
  const undo = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  return (
    <Card w="100%" maxW={560} gap={5} p={4}>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box row align="center" justify="between" gap={4} radius="card" border p={4}>
        <Box shrink>
          <Label>{content.use}</Label>
          <Text variant="caption" color="fgMuted">
            {content.useText}
          </Text>
        </Box>
        <Switch defaultChecked />
      </Box>
      {memories.length > 0 ? (
        <Box divide aria-label={content.list} role="list">
          {memories.map((memory) => (
            <Box key={memory.id} row align="start" justify="between" gap={3} py={3}>
              <Box shrink>
                <Text variant="small">{memory.text}</Text>
                <Text variant="caption" color="fgMuted">
                  {memory.from}
                </Text>
              </Box>
              <IconButton
                color="fgMuted"
                size="sm"
                aria-label={content.forget(memory.text)}
                onPress={() => {
                  setBefore(memories);
                  setMemories(memories.filter((other) => other.id !== memory.id));
                  // The removed button had the focus: Undo is the next thing people may want.
                  requestAnimationFrame(() => undo.current?.focus());
                }}
              >
                <TrashStrokeIcon />
              </IconButton>
            </Box>
          ))}
        </Box>
      ) : (
        <Text align="center" variant="small" color="fgMuted">
          {content.empty}
        </Text>
      )}
      <Box aria-live="polite">
        {before && (
          <Box row align="center" justify="between" gap={3} radius="md" bg="muted" py={1.5} pr={1.5} pl={3}>
            <Text variant="small">{content.forgotten}</Text>
            <Button
              ref={undo}
              size="sm"
              variant="ghost"
              onPress={() => {
                setMemories(before);
                setBefore(null);
                field.current?.focus();
              }}
            >
              {content.undo}
            </Button>
          </Box>
        )}
      </Box>
      <Box row gap={2}>
        <Input
          ref={field}
          aria-label={content.field}
          placeholder={content.placeholder}
          value={draft}
          onValueChange={(value) => setDraft(value)}
          style={{ flex: 1 }}
        />
        <Button
          variant="secondary"
          onPress={() => {
            const text = draft.trim();
            if (!text) return;
            setMemories([...memories, { id: next.current, text, from: content.added }]);
            next.current += 1;
            setBefore(null);
            setDraft("");
          }}
        >
          {content.add}
        </Button>
      </Box>
    </Card>
  );
}
