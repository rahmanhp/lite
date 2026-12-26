import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { NotificationList } from "@/components/ui/notification-center";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Inbox",
  back: "Back to the inbox",
  accept: "Accept",
  decline: "Decline",
  accepted: "You joined the project.",
  declined: "You said no. They get a short message.",
  pick: "Choose a message to read it here.",
  items: [
    {
      id: "mention",
      initials: "DK",
      person: "Dina Kusuma",
      title: "Dina mentioned you in Website refresh",
      time: "5 min ago",
      text: "Could you check the new menu on a small phone? The last item may be cut off.",
      action: "Open comment",
      unread: true,
    },
    {
      id: "invite",
      initials: "BS",
      person: "Bima Surya",
      title: "Bima invited you to Spring campaign",
      time: "1 hour ago",
      text: "You would be able to edit tasks and files in this project.",
      invite: true,
      unread: true,
    },
    {
      id: "due",
      initials: "NL",
      person: "Nadia Lestari",
      title: "Nadia finished Test the backup",
      time: "Yesterday",
      text: "The backup came back in four minutes. Nothing was missing.",
      action: "Open task",
      unread: false,
    },
    {
      id: "report",
      initials: "WR",
      person: "Weekly report",
      title: "Your weekly report is ready",
      time: "Monday",
      text: "18 tasks done, 4 new ones, and one that is late.",
      action: "Read report",
      unread: false,
    },
  ],
};

/** Everything that asks for attention, with the open message beside it. Reading one marks it as read. */
export function NotificationsInbox() {
  const [open, setOpen] = useState(content.items[0].id);
  // One side at a time: the list, or the open one.
  const [reading, setReading] = useState(false);
  const [unread, setUnread] = useState(content.items.filter((item) => item.unread).map((item) => item.id));
  const [answer, setAnswer] = useState<"accepted" | "declined" | null>(null);
  const item = content.items.find((one) => one.id === open) ?? content.items[0];
  return (
    <Box w="100%">
      <Box h={480} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        {!reading ? (
          <NotificationList
            labels={{ title: content.title }}
            items={content.items.map((one) => ({
              id: one.id,
              title: one.title,
              time: one.time,
              unread: unread.includes(one.id),
              media: (
                <Avatar size={32}>
                  <AvatarFallback>{one.initials}</AvatarFallback>
                </Avatar>
              ),
            }))}
            onSelect={(id) => {
              setOpen(id);
              setReading(true);
              setUnread(unread.filter((one) => one !== id));
            }}
            onMarkAllRead={() => setUnread([])}
          />
        ) : (
          <Box flex gap={4} p={5} aria-label={item.title}>
            <Button ml={-2} self="start" size="sm" variant="ghost" onPress={() => setReading(false)}>
              {content.back}
            </Button>
            <Box row align="center" gap={3}>
              <Avatar aria-hidden size={40}>
                <AvatarFallback>{item.initials}</AvatarFallback>
              </Avatar>
              <Box shrink>
                <Text variant="small" weight="semibold">
                  {item.person}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {item.time}
                </Text>
              </Box>
            </Box>
            <Text variant="h6">{item.title}</Text>
            <Text variant="body" color="fgMuted">
              {item.text}
            </Text>
            {item.invite ? (
              answer ? (
                <Text variant="small" weight="medium" aria-live="polite">
                  {content[answer]}
                </Text>
              ) : (
                <Box row gap={2}>
                  <Button onPress={() => setAnswer("accepted")}>{content.accept}</Button>
                  <Button variant="secondary" onPress={() => setAnswer("declined")}>
                    {content.decline}
                  </Button>
                </Box>
              )
            ) : (
              <Button self="start" variant="secondary">
                {item.action}
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
