/** @jsxImportSource preact */
import { arrowLeftStrokeIcon, paperPlaneRightStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Input } from "@/components/ui/input/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const ArrowLeftStrokeIcon = createIcon(arrowLeftStrokeIcon);
const PaperPlaneRightStrokeIcon = createIcon(paperPlaneRightStrokeIcon);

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
    { id: "dina", initials: "DK", name: "Dina Kusuma", time: "9:12", unread: true, messages: [{ mine: false, text: "The new header is live on the test site.", time: "9:10" }, { mine: false, text: "Can you check it on your phone?", time: "9:12" }] },
    { id: "bima", initials: "BS", name: "Bima Surya", time: "Yesterday", unread: false, messages: [{ mine: true, text: "Could you send me the numbers for the report?", time: "16:40" }, { mine: false, text: "Sent. The totals are on the second page.", time: "16:52" }] },
    { id: "nadia", initials: "NL", name: "Nadia Lestari", time: "Monday", unread: false, messages: [{ mine: false, text: "Lunch on Thursday?", time: "11:03" }, { mine: true, text: "Yes, see you at 12.", time: "11:20" }] },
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
    <div className="w-full @container">
      <div className="flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
        <div className={cn("w-full flex-col border-line @sm:flex @sm:w-65 @sm:shrink-0 @sm:border-r", reading ? "hidden" : "flex")}>
          <h2 className="flex h-14 shrink-0 items-center border-b border-line px-4 text-body font-semibold">{content.title}</h2>
          <ul className="flex-1 overflow-y-auto p-2">
            {content.chats.map((item) => {
              const last = sent[item.id]?.at(-1) ?? item.messages[item.messages.length - 1];
              const unread = item.unread && !read.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={item.id === open ? "true" : undefined}
                    onClick={() => {
                      setOpen(item.id);
                      setRead([...read, item.id]);
                      setReading(true);
                      setDraft("");
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-muted aria-[current=true]:@sm:bg-muted"
                  >
                    <Avatar aria-hidden="true" size={40}>
                      <AvatarFallback>{item.initials}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-small font-semibold">{item.name}</span>
                        <span className="shrink-0 text-caption text-fg-muted">{sent[item.id] ? content.now : item.time}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={cn("min-w-0 flex-1 truncate text-caption", unread ? "font-semibold text-fg" : "text-fg-muted")}>{last.text}</span>
                        {unread && (
                          <span className="size-2 shrink-0 rounded-full bg-primary">
                            <span className="sr-only">{content.unread}</span>
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <section aria-label={chat.name} className={cn("min-w-0 flex-1 flex-col @sm:flex", reading ? "flex" : "hidden")}>
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4">
            <IconButton size="sm" aria-label={content.back} className="-ml-2 @sm:hidden" onClick={() => setReading(false)}>
              <ArrowLeftStrokeIcon />
            </IconButton>
            <h3 className="truncate text-small font-semibold">{chat.name}</h3>
          </header>
          <div ref={end} role="log" aria-label={chat.name} tabIndex={0} className="flex-1 overflow-y-auto p-4 focus-visible:-outline-offset-2">
            <ul className="flex flex-col gap-3">
              {messages.map((message, i) => (
                <li key={i} className={cn("flex max-w-4/5 flex-col gap-1", message.mine ? "items-end self-end" : "items-start")}>
                  <span className="sr-only">{message.mine ? content.you : chat.name}</span>
                  <p className={cn("rounded-lg px-3 py-2 text-small wrap-anywhere", message.mine ? "bg-primary text-primary-fg" : "bg-muted")}>{message.text}</p>
                  <span className="text-caption text-fg-muted">{message.time}</span>
                </li>
              ))}
            </ul>
          </div>
          <form
            className="flex shrink-0 gap-2 border-t border-line p-3"
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              setSent({ ...sent, [open]: [...(sent[open] ?? []), { mine: true, text, time: content.now }] });
              setDraft("");
            }}
          >
            <Input
              aria-label={content.field(chat.name)}
              placeholder={content.placeholder}
              autoComplete="off"
              value={draft}
              onChange={(event) => setDraft(event.currentTarget.value)}
              className="min-w-0 flex-1"
            />
            <IconButton type="submit" variant="primary" aria-label={content.send}>
              <PaperPlaneRightStrokeIcon />
            </IconButton>
          </form>
        </section>
      </div>
    </div>
  );
}
