/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { NotificationList } from "@/components/ui/notification-center/preact";
import { cn } from "@/lib/cn";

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
    { id: "mention", initials: "DK", person: "Dina Kusuma", title: "Dina mentioned you in Website refresh", time: "5 min ago", text: "Could you check the new menu on a small phone? The last item may be cut off.", action: "Open comment", unread: true },
    { id: "invite", initials: "BS", person: "Bima Surya", title: "Bima invited you to Spring campaign", time: "1 hour ago", text: "You would be able to edit tasks and files in this project.", invite: true, unread: true },
    { id: "due", initials: "NL", person: "Nadia Lestari", title: "Nadia finished Test the backup", time: "Yesterday", text: "The backup came back in four minutes. Nothing was missing.", action: "Open task", unread: false },
    { id: "report", initials: "WR", person: "Weekly report", title: "Your weekly report is ready", time: "Monday", text: "18 tasks done, 4 new ones, and one that is late.", action: "Read report", unread: false },
  ],
};
/** Everything that asks for attention, with the open message beside it. Reading one marks it as read. */
export function NotificationsInbox() {
  const [open, setOpen] = useState(content.items[0].id);
  // On narrow screens only one side shows: the list, or the open message.
  const [reading, setReading] = useState(false);
  const [unread, setUnread] = useState(content.items.filter((item) => item.unread).map((item) => item.id));
  const [answer, setAnswer] = useState<"accepted" | "declined" | null>(null);
  const item = content.items.find((one) => one.id === open) ?? content.items[0];
  return (
    <div className="w-full @container">
      <h2 className="sr-only">{content.title}</h2>
      <div className="flex min-h-105 overflow-hidden rounded-lg border border-line bg-bg">
        <NotificationList
          labels={{ title: content.title }}
          className={cn("@min-[34rem]:flex @min-[34rem]:w-70 @min-[34rem]:shrink-0 @min-[34rem]:border-r @min-[34rem]:border-line", reading && "hidden")}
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
        <section aria-label={item.title} className={cn("min-w-0 flex-1 flex-col gap-4 p-5 @min-[34rem]:flex", reading ? "flex" : "hidden")}>
          <Button size="sm" variant="ghost" className="-ml-2 self-start @min-[34rem]:hidden" onClick={() => setReading(false)}>
            {content.back}
          </Button>
          <div className="flex items-center gap-3">
            <Avatar aria-hidden="true" size={40}>
              <AvatarFallback>{item.initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-small font-semibold">{item.person}</p>
              <p className="text-caption text-fg-muted">{item.time}</p>
            </div>
          </div>
          <h3 className="text-h6 font-semibold">{item.title}</h3>
          <p className="text-body text-fg-muted">{item.text}</p>
          {item.invite ? (
            answer ? (
              <p role="status" className="text-small font-medium">
                {content[answer]}
              </p>
            ) : (
              <div className="flex gap-2">
                <Button onClick={() => setAnswer("accepted")}>{content.accept}</Button>
                <Button variant="secondary" onClick={() => setAnswer("declined")}>
                  {content.decline}
                </Button>
              </div>
            )
          ) : (
            <Button variant="secondary" className="self-start">
              {item.action}
            </Button>
          )}
        </section>
      </div>
    </div>
  );
}
