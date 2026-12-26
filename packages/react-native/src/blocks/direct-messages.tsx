import { ArrowLeftStrokeIcon, PaperPlaneRightStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState } from "react";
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

/** Conversations between people: the list and the open chat side by side, or one at a time on narrow screens. */
export function DirectMessages() {
  const [open, setOpen] = useState<string>(content.chats[0].id);
  // On narrow screens only one side shows: the list, or the open chat.
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState<readonly string[]>([]);
  const [sent, setSent] = useState<Record<string, Message[]>>({});
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const chat = content.chats.find((item) => item.id === open) ?? content.chats[0];
  const messages: Message[] = [...chat.messages, ...(sent[open] ?? [])];
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight;
  }, [messages.length, open]);
  return (
    <Box w="100%">
      <Box row h={480} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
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
                <Box key={item.id}>
                  <Pressable
                    row
                    w="100%"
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
                </Box>
              );
            })}
          </Box>
        </Box>
        <Box flex aria-label={chat.name}>
          <Box row h={56} align="center" gap={2} borderBottom px={4}>
            <IconButton ml={-2} size="sm" aria-label={content.back} onPress={() => setReading(false)}>
              <ArrowLeftStrokeIcon />
            </IconButton>
            <Text truncate variant="small" weight="semibold" role="heading">
              {chat.name}
            </Text>
          </Box>
          <Box flex p={4} ref={end} aria-label={chat.name}>
            <Box gap={3}>
              {messages.map((message, i) => (
                <Box
                  key={i}
                  gap={1}
                  align={message.mine ? "end" : "start"}
                  self={message.mine ? "end" : undefined} /* TODO(port): max-w-4/5 */
                >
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
            </Box>
          </Box>
          <Box row gap={2} borderTop p={3}>
            <Input
              aria-label={content.field(chat.name)}
              placeholder={content.placeholder}
              autoComplete="off"
              value={draft}
              onValueChange={(value) => setDraft(value)}
              style={{ flex: 1 }}
            />
            <IconButton variant="primary" aria-label={content.send}>
              <PaperPlaneRightStrokeIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
