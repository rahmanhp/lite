import {
  ChatTeardropTextStrokeIcon,
  CheckCircleStrokeIcon,
  FileTextStrokeIcon,
  GlobeStrokeIcon,
  PackageStrokeIcon,
} from "@liteds/icons-react-native";
import { useState } from "react";
import { Image } from "react-native";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { ComparisonTable } from "@/components/ui/comparison-table";
import { EditableGrid } from "@/components/ui/editable-grid";
import { EventCalendar } from "@/components/ui/event-calendar";
import { FileManager, type FileItem } from "@/components/ui/file-manager";
import { Gantt } from "@/components/ui/gantt";
import { ImageCompare } from "@/components/ui/image-compare";
import { JsonViewer } from "@/components/ui/json-viewer";
import { Kanban } from "@/components/ui/kanban";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Leaderboard } from "@/components/ui/leaderboard";
import { LiveCursors } from "@/components/ui/live-cursors";
import { OrgChart } from "@/components/ui/org-chart";
import { PresenceBar } from "@/components/ui/presence-bar";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { RollingNumber } from "@/components/ui/rolling-number";
import { SortableList } from "@/components/ui/sortable-list";
import { SwipeDeck } from "@/components/ui/swipe-deck";
import { Text } from "@/components/ui/text";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { VersionHistory } from "@/components/ui/version-history";
import { VideoPlayer } from "@/components/ui/video-player";
import { PICTURE } from "./agents";

const ayu = { id: "ayu", name: "Ayu Pratama", detail: "Design" };
const budi = { id: "budi", name: "Budi Santoso", detail: "Engineering" };
const citra = { id: "citra", name: "Citra Lestari", detail: "Product" };
const dewi = { id: "dewi", name: "Dewi Anggraini", detail: "Engineering" };
const eko = { id: "eko", name: "Eko Wijaya", detail: "Support" };
const SITE = "https://litedesignsystem.vercel.app/demo";
const PEAKS = [0.8, 0.65, 0.7, 0.5, 0.6, 0.63, 0.5, 0.74, 0.87, 0.63, 0.52, 0.64, 0.54, 0.5, 0.69, 1, 0.73, 0.56, 0.68, 0.5, 0.54, 0.7, 0.49, 0.81, 0.63, 0.7, 0.47, 0.5, 0.69, 0.48, 0.61, 0.95, 0.72, 0.5, 0.62, 0.3];
const fillImage = (opacity: number) => <Image source={{ uri: PICTURE }} alt="" style={{ width: "100%", height: "100%", opacity }} />;

const FILES: FileItem[] = [
  { id: "brand", name: "Brand", kind: "folder", modified: "Today" },
  { id: "clients", name: "Clients", kind: "folder", modified: "Monday" },
  { id: "plan", name: "Launch plan.txt", kind: "text", size: 18_400, modified: "Today", modifiedAt: "2026-12-25" },
  { id: "budget", name: "Budget 2027.pdf", kind: "pdf", size: 412_000, modified: "Yesterday", modifiedAt: "2026-12-24" },
  { id: "teaser", name: "Teaser.mp4", kind: "video", size: 48_600_000, modified: "12 Dec", modifiedAt: "2026-12-12" },
  { id: "logos", name: "Logos", kind: "folder", parent: "brand", modified: "Today" },
  { id: "cover", name: "Cover photo.png", kind: "image", parent: "brand", size: 2_300_000, modified: "Yesterday" },
];
const meta = (label: string, due: string) => (
  <Box row align="center" justify="between">
    <Badge variant="secondary">{label}</Badge>
    <Text variant="caption" color="fgMuted">
      {due}
    </Text>
  </Box>
);

function RollingDemo() {
  const [value, setValue] = useState(12_480);
  return (
    <Box gap={3}>
      <RollingNumber variant="h1" value={value} />
      <RollingNumber variant="h3" weight="semibold" value={value * 3.1} format={{ style: "currency", currency: "USD" }} />
      <Button size="sm" variant="secondary" self="start" onPress={() => setValue(value + 1377)}>
        Change the number
      </Button>
    </Box>
  );
}

function FilesDemo() {
  const [files, setFiles] = useState(FILES);
  return (
    <FileManager
      files={files}
      onRename={(file, name) => setFiles(files.map((one) => (one.id === file.id ? { ...one, name } : one)))}
      onMove={(ids, folder) => setFiles(files.map((one) => (ids.includes(one.id) ? { ...one, parent: folder ?? undefined } : one)))}
      onDelete={(ids) => setFiles(files.filter((one) => !ids.includes(one.id)))}
      onNewFolder={(folder) => setFiles([...files, { id: String(files.length), name: "New folder", kind: "folder", parent: folder ?? undefined }])}
    />
  );
}

function CommentsDemo() {
  const [comments, setComments] = useState<ThreadComment[]>([
    { id: "k1", author: ayu, text: "@Budi Santoso is this date safe? Testing ends on the 15th.", time: "2 hours ago", reactions: [{ emoji: "👀", count: 1, people: ["Citra Lestari"] }] },
    { id: "k2", author: budi, text: "Yes, there are three free days after the tests.", time: "1 hour ago", reactions: [{ emoji: "👍", count: 2, mine: true, people: ["Ayu Pratama"] }] },
    { id: "k3", author: dewi, text: "I can start the tests a day earlier if that helps.", time: "20 minutes ago", mine: true },
  ]);
  const [resolved, setResolved] = useState(false);
  return (
    <CommentThread
      comments={comments}
      me={dewi}
      people={[ayu, budi, citra]}
      quote="We will launch on 18 January."
      resolved={resolved}
      onResolvedChange={setResolved}
      onReply={(text) => setComments([...comments, { id: String(comments.length), author: dewi, text, time: "Just now", mine: true }])}
      onEdit={(id, text) => setComments(comments.map((one) => (one.id === id ? { ...one, text, edited: true } : one)))}
      onDelete={(id) => setComments(comments.filter((one) => one.id !== id))}
      onReact={(id, reactions) => setComments(comments.map((one) => (one.id === id ? { ...one, reactions } : one)))}
    />
  );
}

export const data = {
  timeline: () => (
    <Box gap={6}>
      <Timeline>
        <TimelineItem title="Order placed" time="Mon 9:12" tone="green">
          We sent the receipt by email.
        </TimelineItem>
        <TimelineItem title="On its way" time="Tue 8:05" state="current">
          The driver is 4 stops away.
        </TimelineItem>
        <TimelineItem title="Delivered" time="Tue 14:00" state="upcoming" />
      </Timeline>
      <Timeline layout="split">
        <TimelineItem title="Two people and an idea" time="Mar 2021" icon={<GlobeStrokeIcon />} tone="blue">
          The first version was a spreadsheet.
        </TimelineItem>
        <TimelineItem title="First 1,000 customers" time="Jun 2023" icon={<PackageStrokeIcon />} tone="green">
          The team grew to twelve.
        </TimelineItem>
      </Timeline>
    </Box>
  ),
  carousel: () => (
    <Carousel aria-label="Places to stay" perView={2}>
      {["Lake house", "City loft", "Beach cabin"].map((name) => (
        <Box key={name} radius="card" border style={{ overflow: "hidden" }}>
          <Image source={{ uri: PICTURE }} alt="" style={{ height: 140 }} />
          <Box p={3}>
            <Text weight="medium">{name}</Text>
          </Box>
        </Box>
      ))}
    </Carousel>
  ),
  "sortable-list": () => (
    <SortableList
      aria-label="Tasks for today"
      moveButtons
      defaultItems={[
        { id: "brief", label: "Read the brief", detail: "10 minutes" },
        { id: "sketch", label: "Sketch three ideas", detail: "1 hour" },
        { id: "address", label: "Address", detail: "Always last", disabled: true },
      ]}
    />
  ),
  "rolling-number": RollingDemo,
  "image-compare": () => <ImageCompare before={fillImage(1)} after={<Box flex style={{ backgroundColor: "#0a1a4a" }}>{fillImage(0.35)}</Box>} />,
  "key-value-list": () => (
    <Box gap={6}>
      <KeyValueList items={[{ label: "Order number", value: "10482", copy: "10482" }, { label: "Total", value: "$148.00" }, { label: "Note for the driver" }]} />
      <KeyValueList layout="grid" items={[{ label: "Region", value: "Singapore" }, { label: "Memory", value: "16 GB" }, { label: "System", value: "Ubuntu 26.04" }]} />
    </Box>
  ),
  "comparison-table": () => (
    <ComparisonTable
      caption="Compare the plans"
      columns={[
        { id: "free", name: "Free", detail: "$0" },
        { id: "team", name: "Team", detail: "$12 a month", badge: "Popular" },
        { id: "company", name: "Company", detail: "$28 a month" },
      ]}
      groups={[
        {
          title: "Work",
          rows: [
            { label: "Projects", values: { free: "3", team: "No limit", company: "No limit" } },
            { label: "Storage", detail: "for each person", values: { free: "2 GB", team: "100 GB", company: "1 TB" } },
          ],
        },
        { title: "Safety", rows: [{ label: "Single sign-on", values: { free: false, team: false, company: true } }] },
      ]}
    />
  ),
  "json-viewer": () => <JsonViewer title="order.json" defaultDepth={2} value={{ id: 10482, status: "paid", gift: false, note: null, customer: { name: "Ayu Pratama", tags: ["newsletter", "returning"] }, discounts: [] }} />,
  "audio-player": () => (
    <Box gap={3}>
      <AudioPlayer src={`${SITE}/morning.mp3`} title="A slow morning" artist="Lite sessions, part 4" />
      <AudioPlayer src={`${SITE}/morning.mp3`} title="Voice message from Budi" size="compact" peaks={PEAKS} />
    </Box>
  ),
  "video-player": () => <VideoPlayer src={`${SITE}/waves.mp4`} title="Slow colors" />,
  "event-calendar": () => {
    const events = [
      { id: "standup", title: "Team standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30" },
      { id: "review", title: "Design review", start: "2026-12-16T10:00", end: "2026-12-16T11:30", tone: "green", detail: "Room 2" },
      { id: "call", title: "Call with the client", start: "2026-12-16T11:00", end: "2026-12-16T12:00", tone: "amber", detail: "Online" },
      { id: "workshop", title: "Workshop", start: "2026-12-17", end: "2026-12-18", tone: "green", detail: "Bandung" },
      { id: "launch", title: "Launch day", start: "2026-12-22", tone: "red" },
    ] as const;
    return (
      <Box gap={4}>
        <EventCalendar today="2026-12-16" events={events} onEventSelect={() => {}} />
        <EventCalendar today="2026-12-16" events={events} defaultView="week" hours={[8, 15]} />
      </Box>
    );
  },
  gantt: () => (
    <Gantt
      today="2026-12-16"
      defaultTasks={[
        { id: "research", name: "Talk to customers", start: "2026-12-07", end: "2026-12-11", progress: 100, tone: "green", group: "Prepare" },
        { id: "brief", name: "Write the brief", start: "2026-12-14", end: "2026-12-15", progress: 100, tone: "green", after: ["research"], group: "Prepare" },
        { id: "design", name: "Design the pages", start: "2026-12-16", end: "2026-12-24", progress: 40, after: ["brief"], group: "Make" },
        { id: "test", name: "Test", start: "2026-12-28", end: "2027-01-04", tone: "amber", after: ["design"], group: "Make" },
        { id: "launch", name: "Launch", start: "2027-01-06", end: "2027-01-06", tone: "red", milestone: true, after: ["test"], group: "Make" },
      ]}
    />
  ),
  kanban: () => (
    <Kanban
      columns={[
        { id: "todo", title: "To do" },
        { id: "doing", title: "In progress", tone: "blue", limit: 1 },
        { id: "done", title: "Done", tone: "green" },
      ]}
      defaultCards={[
        { id: "c1", column: "todo", title: "Write the FAQ", meta: meta("Content", "18 Dec") },
        { id: "c2", column: "todo", title: "Choose photos for the home page", meta: meta("Design", "21 Dec") },
        { id: "c4", column: "doing", title: "New header", meta: meta("Design", "16 Dec") },
        { id: "c5", column: "doing", title: "Faster search", meta: meta("Code", "17 Dec") },
      ]}
      onAdd={() => {}}
    />
  ),
  "org-chart": () => {
    const team = { id: "ratna", name: "Ratna Dewanti", detail: "Chief executive", reports: [{ ...citra, reports: [ayu] }, { ...budi, reports: [dewi, eko] }] };
    return (
      <Box gap={5}>
        <OrgChart root={team} defaultDepth={3} />
        <OrgChart root={team} layout="tree" />
      </Box>
    );
  },
  leaderboard: () => (
    <Box gap={4}>
      <Leaderboard unit="pts" entries={[{ ...ayu, score: 1280, change: 2 }, { ...budi, score: 1195, change: -1 }, { ...citra, score: 1110, change: 0 }, { ...dewi, score: 1045, change: 1, you: true }]} />
      <Leaderboard bars entries={[{ id: "b", name: "Bandung", score: 84 }, { id: "j", name: "Jakarta", score: 71 }]} />
    </Box>
  ),
  "file-manager": FilesDemo,
  "editable-grid": () => (
    <EditableGrid
      aria-label="Products"
      columns={[
        { key: "product", header: "Product" },
        { key: "kind", header: "Kind", type: "select", options: ["Lighting", "Storage", "Textile"], width: 110 },
        { key: "stock", header: "In stock", type: "number", width: 84, validate: (value) => (Number(value) < 0 ? "Stock can't be below 0" : undefined) },
        { key: "online", header: "Online", type: "checkbox" },
      ]}
      defaultRows={[
        { id: "1", product: "Desk lamp", kind: "Lighting", stock: 24, online: true },
        { id: "2", product: "Oak shelf", kind: "Storage", stock: -2, online: true },
        { id: "3", product: "Wool rug", kind: "Textile", stock: 0, online: false },
      ]}
      onAddRow={() => ({ id: String(Math.random()), product: "", kind: "Lighting", stock: 0, online: false })}
    />
  ),
  "swipe-deck": () => (
    <SwipeDeck
      aria-label="Recipes to try this week"
      height={220}
      cards={["🍲 Chicken soto", "🥗 Gado-gado", "🍢 Satay"].map((name) => ({
        id: name,
        label: name.slice(3),
        content: (
          <Box flex align="center" justify="center" gap={2}>
            <Text variant="display">{name.slice(0, 2)}</Text>
            <Text variant="h4">{name.slice(3)}</Text>
          </Box>
        ),
      }))}
    />
  ),
  "comment-thread": CommentsDemo,
  "activity-feed": () => (
    <ActivityFeed
      items={[
        { id: "a1", person: ayu, action: "commented on Launch plan", time: "9:41 AM", day: "Today", icon: <ChatTeardropTextStrokeIcon />, tone: "blue", detail: "Is this date safe? Testing ends on the 15th.", unread: true },
        { id: "a2", person: budi, action: "finished Price page", time: "9:05 AM", day: "Today", icon: <CheckCircleStrokeIcon />, tone: "green" },
        { id: "a3", action: "The backup was saved", time: "3:00 AM", day: "Yesterday", icon: <FileTextStrokeIcon /> },
      ]}
    />
  ),
  "reaction-bar": () => <ReactionBar defaultValue={[{ emoji: "👍", count: 4, mine: true, people: ["Ayu Pratama", "Budi Santoso", "Citra Lestari"] }, { emoji: "🎉", count: 2 }]} />,
  "presence-bar": () => <PresenceBar people={[{ ...dewi, you: true, color: "blue" }, { ...ayu, color: "red" }, { ...budi, color: "green" }, { ...citra, state: "idle", color: "amber" }, { ...eko, color: "cyan" }]} onFollow={() => {}} />,
  "live-cursors": () => (
    <LiveCursors radius="card" border p={4} cursors={[{ id: "a", name: "Ayu", x: 20, y: 30, color: "red" }, { id: "b", name: "Budi", x: 80, y: 20, color: "green", message: "Can we make this bigger?" }]}>
      <Text variant="h4">Launch plan</Text>
      <Box h={120} />
    </LiveCursors>
  ),
  "version-history": () => (
    <VersionHistory
      defaultValue="v4"
      onRestore={() => {}}
      versions={[
        { id: "v6", time: "9:41 AM", day: "Today", authors: [ayu, budi], summary: "Changed the launch date" },
        { id: "v4", time: "5:30 PM", day: "Yesterday", authors: [citra], name: "Sent to the client" },
        { id: "v2", time: "10:02 AM", day: "Monday", authors: [ayu] },
      ]}
    />
  ),
};
