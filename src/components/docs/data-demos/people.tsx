"use client";

import { ChatCircleStrokeIcon, CheckStrokeIcon, CloudCheckStrokeIcon, FileStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { useEffect, useState } from "react";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { fill } from "@/components/ui/input-utils";
import { LiveCursors } from "@/components/ui/live-cursors";
import { PresenceBar } from "@/components/ui/presence-bar";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { VersionHistory } from "@/components/ui/version-history";
import { dataDemo as c } from "@/content/data-demo";

const ME = c.people[3];

export function CommentThreadDemo({ settled = false }: { settled?: boolean }) {
  const [comments, setComments] = useState<ThreadComment[]>(c.comments.list.map((item) => ({ ...item, reactions: "reactions" in item ? item.reactions.map((one) => ({ ...one, people: [...one.people] })) : undefined })));
  const [resolved, setResolved] = useState(settled);
  const change = (id: string, next: Partial<ThreadComment>) => setComments(comments.map((item) => (item.id === id ? { ...item, ...next } : item)));
  return (
    <CommentThread
      className="max-w-120"
      quote={c.comments.quote}
      comments={settled ? comments.slice(0, 2) : comments}
      me={ME}
      people={[...c.people]}
      resolved={resolved}
      onResolvedChange={setResolved}
      onReply={(text) => setComments([...comments, { id: `mine-${comments.length}`, author: ME, text, time: c.comments.now, mine: true }])}
      onEdit={(id, text) => change(id, { text, edited: true })}
      onDelete={(id) => setComments(comments.filter((item) => item.id !== id))}
      onReact={(id, reactions) => change(id, { reactions })}
    />
  );
}

const KINDS = { comment: <ChatCircleStrokeIcon />, done: <CheckStrokeIcon />, backup: <CloudCheckStrokeIcon />, file: <FileStrokeIcon />, join: <PlusStrokeIcon /> };

export function ActivityFeedDemo() {
  const [more, setMore] = useState(0);
  const items = [...Array.from({ length: more }, (_, i) => ({ ...c.activity.next, id: `new-${more - i}` })), ...c.activity.items];
  return (
    <div className="flex w-full max-w-120 flex-col items-center gap-6">
      <Button variant="secondary" size="sm" onClick={() => setMore(more + 1)}>
        {c.activity.add}
      </Button>
      <ActivityFeed
        items={items.map((item) => ({
          ...item,
          icon: KINDS[item.kind],
          action: (
            <>
              {item.action} {item.target && <strong>{item.target}</strong>}
            </>
          ),
        }))}
      />
    </div>
  );
}

export function ReactionBarDemo({ empty = false }: { empty?: boolean }) {
  return <ReactionBar defaultValue={empty ? [] : c.reactions.map((item) => ({ ...item, mine: "mine" in item, people: [...item.people] }))} />;
}

export function PresenceBarDemo() {
  const [following, setFollowing] = useState<string | null>(null);
  return <PresenceBar people={[...c.presence]} max={4} following={following} onFollow={setFollowing} />;
}

/** Places the two cursors go to, one after the other. */
const PATHS = [
  [[18, 30], [34, 62], [58, 40], [26, 74]],
  [[70, 24], [82, 58], [62, 78], [46, 30]],
];

export function LiveCursorsDemo() {
  const [step, setStep] = useState(0);
  const [me, setMe] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    // People who asked for less motion see the cursors stand still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep((n) => n + 1), 1400);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex w-full max-w-140 flex-col gap-3">
      <LiveCursors
        onMove={setMe}
        className="overflow-hidden rounded-lg border border-line bg-bg"
        cursors={PATHS.map((path, i) => {
          const [x, y] = path[step % path.length];
          return { id: c.people[i].id, name: c.people[i].name, x, y, color: i ? "green" : "red", message: i && step % 4 === 2 ? c.cursors.message : undefined };
        })}
      >
        <div className="flex min-h-64 flex-col gap-3 p-6 text-left">
          <p className="text-h4 text-fg">{c.cursors.title}</p>
          <p className="text-small text-fg-muted">{c.cursors.text}</p>
          <span className="h-2 w-full rounded-full bg-muted" />
          <span className="h-2 w-5/6 rounded-full bg-muted" />
          <span className="h-2 w-2/3 rounded-full bg-muted" />
        </div>
      </LiveCursors>
      <p className="text-caption text-fg-muted tabular-nums">{me ? fill(c.cursors.you, me) : c.cursors.out}</p>
    </div>
  );
}

export function VersionHistoryDemo() {
  const [value, setValue] = useState<string>(c.versions.list[0].id);
  const [restored, setRestored] = useState("");
  const versions = c.versions.list.map((item) => ({ ...item, authors: [...item.authors] }));
  const chosen = versions.find((item) => item.id === value);
  const nameOf = (item: (typeof versions)[number]) => ("name" in item ? item.name : `${item.day}, ${item.time}`);
  return (
    <div className="flex w-full max-w-88 flex-col gap-3">
      <VersionHistory
        versions={versions}
        value={value}
        onValueChange={(id) => {
          setValue(id);
          setRestored("");
        }}
        onRestore={(version) => {
          const item = versions.find((other) => other.id === version.id);
          if (item) setRestored(nameOf(item));
        }}
      />
      <p role="status" className="text-small text-fg-muted">
        {restored ? fill(c.versions.restored, { name: restored }) : chosen && fill(c.versions.preview, { name: nameOf(chosen) })}
      </p>
    </div>
  );
}
