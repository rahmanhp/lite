import {
  ArchiveStrokeIcon,
  ArrowLeftStrokeIcon,
  ForwardStrokeIcon,
  ReplyStrokeIcon,
  StarStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react-native";
import { useState } from "react";
import { ScrollView } from "react-native";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Pressable } from "@/components/ui/pressable";
import { SearchInput } from "@/components/ui/search-input";
import { SwipeRow } from "@/components/ui/swipe-row";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Mail",
  search: "Search mail",
  back: "Back to the list",
  archive: "Archive",
  remove: "Delete",
  star: "Star",
  reply: "Reply",
  forward: "Forward",
  unread: "Unread",
  to: "To you",
  gone: { archive: "Mail archived", remove: "Mail deleted" },
  undo: "Undo",
  nothing: "No mail here.",
  mails: [
    {
      id: "press",
      from: "Dina Kusuma",
      initials: "DK",
      subject: "Print proofs for Friday",
      time: "9:41",
      unread: true,
      text: [
        "The proofs are in. The blue on page four looks darker than on screen, the rest is fine.",
        "Can you say yes or no before Friday noon? The printer keeps our slot until then.",
      ],
    },
    {
      id: "venue",
      from: "Harbor Hall",
      initials: "HH",
      subject: "Your room on 16 January",
      time: "8:15",
      unread: true,
      text: [
        "We keep the large room for you from 9:00 to 17:00, with 60 chairs and a screen.",
        "Tell us by 10 January if you also need lunch.",
      ],
    },
    {
      id: "numbers",
      from: "Bima Surya",
      initials: "BS",
      subject: "Numbers for the report",
      time: "Yesterday",
      unread: false,
      text: ["All numbers are in the sheet. The totals are on the second page.", "I left a note next to the two that look odd."],
    },
    {
      id: "thanks",
      from: "Nadia Lestari",
      initials: "NL",
      subject: "Thank you!",
      time: "Monday",
      unread: false,
      text: ["The workshop was great, everybody talks about it.", "Shall we do another one in spring?"],
    },
  ],
};
type Gone = { id: string; how: keyof typeof content.gone };

/** A mailbox: search, read and answer. Swipe a mail to archive or delete it, and bring it back when it was a slip. */
export function MailInbox() {
  const [open, setOpen] = useState(content.mails[0].id);
  // One side at a time: the list, or the open one.
  const [reading, setReading] = useState(false);
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<string[]>([content.mails[0].id]);
  const [starred, setStarred] = useState<string[]>(["venue"]);
  const [gone, setGone] = useState<Gone[]>([]);
  const mails = content.mails.filter(
    (mail) => !gone.some((one) => one.id === mail.id) && `${mail.from} ${mail.subject}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const mail = mails.find((one) => one.id === open) ?? mails[0];
  const last = gone.at(-1);
  const drop = (id: string, how: Gone["how"]) => {
    setGone([...gone, { id, how }]);
    setReading(false);
  };
  return (
    <Box w="100%">
      <Box h={520} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        {!reading || !mail ? (
          <Box flex>
            <Box gap={3} borderBottom p={3}>
              <Box px={1}>
                <Text variant="body" weight="semibold">
                  {content.title}
                </Text>
              </Box>
              <SearchInput aria-label={content.search} placeholder={content.search} value={query} onValueChange={setQuery} />
            </Box>
            <ScrollView style={{ flex: 1 }}>
              {mails.map((one) => (
                <Box key={one.id} borderBottom>
                  <SwipeRow
                    leading={[
                      { label: content.archive, icon: <ArchiveStrokeIcon />, tone: "success", onSelect: () => drop(one.id, "archive") },
                    ]}
                    trailing={[
                      { label: content.remove, icon: <TrashStrokeIcon />, tone: "danger", onSelect: () => drop(one.id, "remove") },
                    ]}
                  >
                    <Pressable
                      w="100%"
                      gap={0.5}
                      px={4}
                      py={3}
                      onPress={() => {
                        setOpen(one.id);
                        setRead([...read, one.id]);
                        setReading(true);
                      }}
                    >
                      <Box row align="center" gap={2}>
                        {one.unread && !read.includes(one.id) && <Box size={8} radius="full" bg="primary"></Box>}
                        <Text align="left" truncate variant="small" weight="semibold" style={{ flex: 1 }}>
                          {one.from}
                        </Text>
                        <Text align="left" variant="caption" color="fgMuted" style={{ flexShrink: 0 }}>
                          {one.time}
                        </Text>
                      </Box>
                      <Text align="left" truncate variant="small">
                        {one.subject}
                      </Text>
                      <Text align="left" truncate variant="caption" color="fgMuted">
                        {one.text[0]}
                      </Text>
                    </Pressable>
                  </SwipeRow>
                </Box>
              ))}
              {mails.length === 0 && (
                <Box px={4} py={10}>
                  <Text align="center" variant="small" color="fgMuted">
                    {content.nothing}
                  </Text>
                </Box>
              )}
            </ScrollView>
            <Box
              row
              align="center"
              justify="between"
              gap={2}
              px={4}
              borderTop={last ? true : undefined}
              py={last ? 2 : undefined}
              aria-live="polite"
            >
              <Text variant="small">{last && content.gone[last.how]}</Text>
              {last && (
                <Button size="sm" variant="ghost" onPress={() => setGone(gone.slice(0, -1))}>
                  {content.undo}
                </Button>
              )}
            </Box>
          </Box>
        ) : (
          <Box flex aria-label={mail.subject}>
            <Box row h={56} align="center" gap={1} borderBottom px={3}>
              <IconButton size="sm" aria-label={content.back} onPress={() => setReading(false)}>
                <ArrowLeftStrokeIcon />
              </IconButton>
              <IconButton size="sm" aria-label={content.archive} onPress={() => drop(mail.id, "archive")}>
                <ArchiveStrokeIcon />
              </IconButton>
              <IconButton size="sm" aria-label={content.remove} onPress={() => drop(mail.id, "remove")}>
                <TrashStrokeIcon />
              </IconButton>
              <IconButton
                size="sm"
                aria-label={content.star}
                aria-pressed={starred.includes(mail.id)}
                onPress={() => setStarred(starred.includes(mail.id) ? starred.filter((id) => id !== mail.id) : [...starred, mail.id])}
                style={{ marginStart: "auto" }}
              >
                <StarStrokeIcon />
              </IconButton>
            </Box>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, gap: 16, padding: 20 }}>
              <Text variant="h6">{mail.subject}</Text>
              <Box row align="center" gap={3}>
                <Avatar aria-hidden size={40}>
                  <AvatarFallback>{mail.initials}</AvatarFallback>
                </Avatar>
                <Box flex>
                  <Text variant="small" weight="semibold">
                    {mail.from}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {content.to} · {mail.time}
                  </Text>
                </Box>
              </Box>
              {mail.text.map((text) => (
                <Text key={text} variant="small">
                  {text}
                </Text>
              ))}
              <Box row wrap gap={2} pt={2} style={{ marginTop: "auto" }}>
                <Button size="sm" variant="secondary">
                  <ReplyStrokeIcon />
                  {content.reply}
                </Button>
                <Button size="sm" variant="secondary">
                  <ForwardStrokeIcon />
                  {content.forward}
                </Button>
              </Box>
            </ScrollView>
          </Box>
        )}
      </Box>
    </Box>
  );
}
