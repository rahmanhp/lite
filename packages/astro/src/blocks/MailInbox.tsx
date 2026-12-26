/** @jsxImportSource preact */
import { archiveStrokeIcon, arrowLeftStrokeIcon, forwardStrokeIcon, replyStrokeIcon, starStrokeIcon, trashStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { SearchInput } from "@/components/ui/search-input/preact";
import { SwipeRow } from "@/components/ui/swipe-row/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const ArchiveStrokeIcon = createIcon(archiveStrokeIcon);
const TrashStrokeIcon = createIcon(trashStrokeIcon);
const ArrowLeftStrokeIcon = createIcon(arrowLeftStrokeIcon);
const StarStrokeIcon = createIcon(starStrokeIcon);
const ReplyStrokeIcon = createIcon(replyStrokeIcon);
const ForwardStrokeIcon = createIcon(forwardStrokeIcon);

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
    { id: "press", from: "Dina Kusuma", initials: "DK", subject: "Print proofs for Friday", time: "9:41", unread: true, text: ["The proofs are in. The blue on page four looks darker than on screen, the rest is fine.", "Can you say yes or no before Friday noon? The printer keeps our slot until then."] },
    { id: "venue", from: "Harbor Hall", initials: "HH", subject: "Your room on 16 January", time: "8:15", unread: true, text: ["We keep the large room for you from 9:00 to 17:00, with 60 chairs and a screen.", "Tell us by 10 January if you also need lunch."] },
    { id: "numbers", from: "Bima Surya", initials: "BS", subject: "Numbers for the report", time: "Yesterday", unread: false, text: ["All numbers are in the sheet. The totals are on the second page.", "I left a note next to the two that look odd."] },
    { id: "thanks", from: "Nadia Lestari", initials: "NL", subject: "Thank you!", time: "Monday", unread: false, text: ["The workshop was great, everybody talks about it.", "Shall we do another one in spring?"] },
  ],
};
type Gone = { id: string; how: keyof typeof content.gone };
/** A mailbox: search, read and answer. Swipe a mail to archive or delete it, and bring it back when it was a slip. */
export function MailInbox() {
  const [open, setOpen] = useState(content.mails[0].id);
  // On narrow screens only one side shows: the list, or the open mail.
  const [reading, setReading] = useState(false);
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<string[]>([content.mails[0].id]);
  const [starred, setStarred] = useState<string[]>(["venue"]);
  const [gone, setGone] = useState<Gone[]>([]);
  const mails = content.mails.filter((mail) => !gone.some((one) => one.id === mail.id) && `${mail.from} ${mail.subject}`.toLowerCase().includes(query.trim().toLowerCase()));
  const mail = mails.find((one) => one.id === open) ?? mails[0];
  const last = gone.at(-1);
  const drop = (id: string, how: Gone["how"]) => {
    setGone([...gone, { id, how }]);
    setReading(false);
  };
  return (
    <div className="w-full @container">
      <div className="flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
        <div className={cn("w-full flex-col border-line @min-[34rem]:flex @min-[34rem]:w-65 @min-[34rem]:shrink-0 @min-[34rem]:border-r", reading ? "hidden" : "flex")}>
          <div className="flex flex-col gap-3 border-b border-line p-3">
            <h2 className="px-1 text-body font-semibold">{content.title}</h2>
            <SearchInput aria-label={content.search} placeholder={content.search} value={query} onValueChange={setQuery} />
          </div>
          <ul className="flex-1 divide-y divide-line overflow-x-hidden overflow-y-auto">
            {mails.map((one) => (
              <li key={one.id}>
                <SwipeRow
                  leading={[{ label: content.archive, icon: <ArchiveStrokeIcon />, tone: "success", onSelect: () => drop(one.id, "archive") }]}
                  trailing={[{ label: content.remove, icon: <TrashStrokeIcon />, tone: "danger", onSelect: () => drop(one.id, "remove") }]}
                >
                  <button
                    type="button"
                    aria-current={one.id === mail?.id ? "true" : undefined}
                    onClick={() => {
                      setOpen(one.id);
                      setRead([...read, one.id]);
                      setReading(true);
                    }}
                    className="flex w-full cursor-pointer flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2 aria-[current=true]:@min-[34rem]:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      {one.unread && !read.includes(one.id) && (
                        <span className="size-2 shrink-0 rounded-full bg-primary">
                          <span className="sr-only">{content.unread}</span>
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate text-small font-semibold">{one.from}</span>
                      <span className="shrink-0 text-caption text-fg-muted">{one.time}</span>
                    </span>
                    <span className="truncate text-small">{one.subject}</span>
                    <span className="truncate text-caption text-fg-muted">{one.text[0]}</span>
                  </button>
                </SwipeRow>
              </li>
            ))}
            {mails.length === 0 && <li className="px-4 py-10 text-center text-small text-fg-muted">{content.nothing}</li>}
          </ul>
          <p role="status" className={cn("flex items-center justify-between gap-2 px-4 text-small", last && "border-t border-line py-2")}>
            {last && content.gone[last.how]}
            {last && (
              <Button size="sm" variant="ghost" onClick={() => setGone(gone.slice(0, -1))}>
                {content.undo}
              </Button>
            )}
          </p>
        </div>
        {mail && (
          <article aria-label={mail.subject} className={cn("min-w-0 flex-1 flex-col @min-[34rem]:flex", reading ? "flex" : "hidden")}>
            <div className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-3">
              <IconButton size="sm" aria-label={content.back} className="@min-[34rem]:hidden" onClick={() => setReading(false)}>
                <ArrowLeftStrokeIcon />
              </IconButton>
              <IconButton size="sm" aria-label={content.archive} onClick={() => drop(mail.id, "archive")}>
                <ArchiveStrokeIcon />
              </IconButton>
              <IconButton size="sm" aria-label={content.remove} onClick={() => drop(mail.id, "remove")}>
                <TrashStrokeIcon />
              </IconButton>
              <IconButton
                size="sm"
                aria-label={content.star}
                aria-pressed={starred.includes(mail.id)}
                className="ml-auto aria-pressed:text-warning"
                onClick={() => setStarred(starred.includes(mail.id) ? starred.filter((id) => id !== mail.id) : [...starred, mail.id])}
              >
                <StarStrokeIcon />
              </IconButton>
            </div>
            <div tabIndex={0} role="region" aria-label={mail.subject} className="flex flex-1 flex-col gap-4 overflow-y-auto p-5 focus-visible:-outline-offset-2">
              <h3 className="text-h6 font-semibold">{mail.subject}</h3>
              <div className="flex items-center gap-3">
                <Avatar aria-hidden="true" size={40}>
                  <AvatarFallback>{mail.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-small font-semibold">{mail.from}</p>
                  <p className="text-caption text-fg-muted">
                    {content.to} · {mail.time}
                  </p>
                </div>
              </div>
              {mail.text.map((text) => (
                <p key={text} className="text-small">
                  {text}
                </p>
              ))}
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button size="sm" variant="secondary">
                  <ReplyStrokeIcon aria-hidden="true" />
                  {content.reply}
                </Button>
                <Button size="sm" variant="secondary">
                  <ForwardStrokeIcon aria-hidden="true" />
                  {content.forward}
                </Button>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
