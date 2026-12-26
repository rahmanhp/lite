/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import type { ThreadComment } from "@/components/ui/comment-thread/comment-thread";
import { CommentThread } from "@/components/ui/comment-thread/preact";
import { PresenceBar } from "@/components/ui/presence-bar/preact";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/preact";
import { VersionHistory } from "@/components/ui/version-history/preact";
import type { Version } from "@/components/ui/version-history/version-history";
import { cn } from "@/lib/cn";

const dina = { id: "dina", name: "Dina Kusuma" };
const bima = { id: "bima", name: "Bima Surya" };
const nadia = { id: "nadia", name: "Nadia Lestari" };
type Part = { id: string; text: string; quote?: string; comments?: ThreadComment[] };
/** Example content: replace it with your own. */
const content = {
  title: "Terms for partners",
  waiting: "Waits for your OK",
  approved: "Approved by you",
  approve: "Approve",
  undo: "Take it back",
  side: "Review",
  comments: "Comments",
  versions: "Versions",
  reply: "Write a reply",
  open: (count: number) => (count === 1 ? "1 open" : `${count} open`),
  parts: [
    { id: "intro", text: "This page says how we work with partners. It is short on purpose." },
    {
      id: "pay",
      text: "We pay partners 20% of the first year. The money arrives within 30 days after the customer has paid.",
      quote: "within 30 days",
      comments: [
        { id: "1", author: nadia, text: "Two partners asked for 14 days. Can we do that?", time: "Yesterday" },
        { id: "2", author: bima, text: "Yes, the new bank runs payments every week.", time: "9:20" },
      ],
    },
    {
      id: "name",
      text: "Partners may use our name and logo on their site, as long as the logo stays as it is.",
      quote: "name and logo",
      comments: [{ id: "3", author: dina, text: "Let us link to the logo files here.", time: "10:05", mine: true }],
    },
    { id: "end", text: "Both sides can stop at any time. What has been earned until then is still paid." },
  ] as Part[],
  history: [
    { id: "v4", day: "Today", time: "9:20", authors: [bima], summary: "Shorter part about stopping" },
    { id: "v3", day: "Yesterday", time: "15:10", authors: [nadia, dina], name: "Sent to partners", summary: "New part about the logo" },
    { id: "v2", day: "Yesterday", time: "11:42", authors: [nadia], summary: "20% instead of 15%" },
    { id: "v1", day: "Monday", time: "10:00", authors: [dina], name: "First draft" },
  ] as Version[],
};
/** A text to agree on: marked passages, the talk about each one beside it, older versions, and one clear yes. */
export function DocumentReview() {
  const [parts, setParts] = useState(content.parts);
  const [resolved, setResolved] = useState<string[]>([]);
  const [active, setActive] = useState("pay");
  const [approved, setApproved] = useState(false);
  const threads = parts.filter((part) => part.comments);
  const change = (id: string, comments: (now: ThreadComment[]) => ThreadComment[]) => setParts(parts.map((part) => (part.id === id ? { ...part, comments: comments(part.comments ?? []) } : part)));
  return (
    <div className="w-full max-w-280 @container">
      <div className="overflow-hidden rounded-lg border border-line bg-bg">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <h2 className="text-body font-semibold">{content.title}</h2>
          <Badge variant={approved ? "success" : "warning"}>{approved ? content.approved : content.waiting}</Badge>
          <div className="ml-auto flex items-center gap-3">
            <PresenceBar
              people={[
                { ...dina, you: true, color: "blue", state: "active" },
                { ...nadia, color: "amber", state: "active" },
              ]}
            />
            <Button size="sm" variant={approved ? "secondary" : "primary"} onClick={() => setApproved(!approved)}>
              {approved ? content.undo : content.approve}
            </Button>
          </div>
        </header>
        <div className="grid @min-[34rem]:grid-cols-[1fr_16rem]">
          <article className="flex flex-col gap-4 px-5 py-6">
            {parts.map((part) => {
              if (!part.quote) return <p key={part.id}>{part.text}</p>;
              const [before, after] = part.text.split(part.quote);
              return (
                <p key={part.id}>
                  {before}
                  <button
                    type="button"
                    aria-pressed={active === part.id}
                    onClick={() => setActive(part.id)}
                    className={cn("cursor-pointer rounded-sm border-b-2 border-warning", resolved.includes(part.id) ? "border-line-strong" : active === part.id ? "bg-warning-subtle" : "hover:bg-warning-subtle")}
                  >
                    {part.quote}
                  </button>
                  {after}
                </p>
              );
            })}
          </article>
          <aside aria-label={content.side} className="border-t border-line bg-surface p-4 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
            <Tabs defaultValue="comments">
              <TabsList variant="pill" aria-label={content.side}>
                <TabsTrigger value="comments">{content.comments}</TabsTrigger>
                <TabsTrigger value="versions">{content.versions}</TabsTrigger>
              </TabsList>
              <TabsContent value="comments" className="flex flex-col gap-3">
                <p role="status" className="text-caption text-fg-muted">
                  {content.open(threads.length - resolved.length)}
                </p>
                {threads.map((part) => (
                  <CommentThread
                    key={part.id}
                    aria-label={part.quote}
                    quote={part.quote}
                    comments={part.comments ?? []}
                    me={dina}
                    labels={{ placeholder: content.reply }}
                    people={[dina, bima, nadia]}
                    resolved={resolved.includes(part.id)}
                    onResolvedChange={(on) => setResolved(on ? [...resolved, part.id] : resolved.filter((id) => id !== part.id))}
                    onReply={(text) => change(part.id, (now) => [...now, { id: `${part.id}-${now.length}`, author: dina, text, time: "Now", mine: true }])}
                    onFocus={() => setActive(part.id)}
                    className={cn("rounded-lg border bg-bg p-3", active === part.id ? "border-line-strong shadow-sm" : "border-line")}
                  />
                ))}
              </TabsContent>
              <TabsContent value="versions">
                <VersionHistory versions={content.history} defaultValue="v4" onRestore={() => {}} />
              </TabsContent>
            </Tabs>
          </aside>
        </div>
      </div>
    </div>
  );
}
