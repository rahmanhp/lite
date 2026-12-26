import { ArrowLeftStrokeIcon, PaperPlaneRightStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Messages",
  unread: "unread",
  back: "Back to messages",
  field: (name: string) => `Message ${name}`,
  placeholder: "Write a message",
  send: "Send",
  you: "You",
  now: "Now",
  chats: [
    {
      id: "dina",
      initials: "DK",
      name: "Dina Kusuma",
      time: "9:12",
      unread: true,
      messages: [
        { mine: false, text: "The new header is live on the test site.", time: "9:10" },
        { mine: false, text: "Can you check it on your phone?", time: "9:12" },
      ],
    },
    {
      id: "bima",
      initials: "BS",
      name: "Bima Surya",
      time: "Yesterday",
      unread: false,
      messages: [
        { mine: true, text: "Could you send me the numbers for the report?", time: "16:40" },
        { mine: false, text: "Sent. The totals are on the second page.", time: "16:52" },
      ],
    },
    {
      id: "nadia",
      initials: "NL",
      name: "Nadia Lestari",
      time: "Monday",
      unread: false,
      messages: [
        { mine: false, text: "Lunch on Thursday?", time: "11:03" },
        { mine: true, text: "Yes, see you at 12.", time: "11:20" },
      ],
    },
  ],
} as const;
type Message = { mine: boolean; text: string; time: string };

/** Conversations between people: the list, and the open chat with a way back. */
export function DirectMessages() {
  const [open, setOpen] = useState<string>(content.chats[0].id);
  // One side at a time: the list, or the open chat.
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState<readonly string[]>([]);
  const [sent, setSent] = useState<Record<string, Message[]>>({});
  const [draft, setDraft] = useState("");
  const end = useRef<ComponentRef<typeof ScrollView>>(null);
  const chat = content.chats.find((item) => item.id === open) ?? content.chats[0];
  const messages: Message[] = [...chat.messages, ...(sent[open] ?? [])];
  const send = () => {
    if (!draft.trim()) return;
    setSent({ ...sent, [open]: [...(sent[open] ?? []), { mine: true, text: draft.trim(), time: content.now }] });
    setDraft("");
  };
  return (
    <Box w="100%">
      <Box h={480} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        {!reading ? (
          <Box flex>
            <Box row h={56} align="center" borderBottom px={4}>
              <Text variant="body" weight="semibold">
                {content.title}
              </Text>
            </Box>
            <Box flex p={2}>
              {content.chats.map((item) => {
                const last = sent[item.id]?.at(-1) ?? item.messages[item.messages.length - 1];
                const unread = item.unread && !read.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    row
                    align="center"
                    gap={3}
                    radius="md"
                    p={2}
                    onPress={() => {
                      setOpen(item.id);
                      setRead([...read, item.id]);
                      setReading(true);
                      setDraft("");
                    }}
                  >
                    <Avatar aria-hidden size={40}>
                      <AvatarFallback>{item.initials}</AvatarFallback>
                    </Avatar>
                    <Box flex>
                      <Box row align="baseline" justify="between" gap={2}>
                        <Text align="left" truncate variant="small" weight="semibold">
                          {item.name}
                        </Text>
                        <Text align="left" variant="caption" color="fgMuted" style={{ flexShrink: 0 }}>
                          {sent[item.id] ? content.now : item.time}
                        </Text>
                      </Box>
                      <Box row align="center" gap={2}>
                        <Text
                          align="left"
                          truncate
                          variant="caption"
                          weight={unread ? "semibold" : undefined}
                          color={unread ? "fg" : "fgMuted"}
                          style={{ flex: 1 }}
                        >
                          {last.text}
                        </Text>
                        {unread && <Box size={8} radius="full" bg="primary"></Box>}
                      </Box>
                    </Box>
                  </Pressable>
                );
              })}
            </Box>
          </Box>
        ) : (
          <Box flex aria-label={chat.name}>
            <Box row h={56} align="center" gap={2} borderBottom px={4}>
              <IconButton ml={-2} aria-label={content.back} onPress={() => setReading(false)}>
                <ArrowLeftStrokeIcon />
              </IconButton>
              <Text truncate variant="small" weight="semibold" role="heading">
                {chat.name}
              </Text>
            </Box>
            <ScrollView
              ref={end}
              style={{ flex: 1 }}
              contentContainerStyle={{ padding: 16, gap: 12 }}
              onContentSizeChange={() => end.current?.scrollToEnd({ animated: false })}
            >
              {messages.map((message, i) => (
                <Box key={i} gap={1} align={message.mine ? "end" : "start"} self={message.mine ? "end" : "start"} maxW="80%">
                  <Box radius="card" px={3} py={2} bg={message.mine ? "primary" : "muted"}>
                    <Text variant="small" color={message.mine ? "primaryFg" : undefined}>
                      {message.text}
                    </Text>
                  </Box>
                  <Text variant="caption" color="fgMuted">
                    {message.time}
                  </Text>
                </Box>
              ))}
            </ScrollView>
            <Box row gap={2} borderTop p={3}>
              <Input
                aria-label={content.field(chat.name)}
                placeholder={content.placeholder}
                autoComplete="off"
                value={draft}
                onValueChange={setDraft}
                onSubmitEditing={send}
                style={{ flex: 1 }}
              />
              <IconButton variant="primary" aria-label={content.send} onPress={send}>
                <PaperPlaneRightStrokeIcon />
              </IconButton>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
