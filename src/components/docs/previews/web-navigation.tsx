import {
  ArchiveStrokeIcon,
  ArrowRightStrokeIcon,
  ArrowUpStrokeIcon,
  BellStrokeIcon,
  CalendarStrokeIcon,
  CameraStrokeIcon,
  CancelStrokeIcon,
  ChatCircleStrokeIcon,
  ChevronDownStrokeIcon,
  ChevronLeftStrokeIcon,
  ChevronRightStrokeIcon,
  FileCodeStrokeIcon,
  FileTextStrokeIcon,
  FolderOpenStrokeIcon,
  GearStrokeIcon,
  HomeSolidIcon,
  HomeStrokeIcon,
  ImageStrokeIcon,
  MagnifyingStrokeIcon,
  MoonStrokeIcon,
  NoteTextStrokeIcon,
  PersonStrokeIcon,
  PlusStrokeIcon,
  ShoppingBagStrokeIcon,
  SunStrokeIcon,
  TextBoldStrokeIcon,
  TextItalicStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { agentDemo } from "@/content/agent-demo";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { Tiny } from "./parts";

const c = catalog.web.navigation;
const card = "flex w-full max-w-40 flex-col rounded-md border border-line bg-bg";
const [dawn] = agentDemo.images.items;
/* eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself */
const picture = (className: string) => <img src={dawn.src} alt="" className={cn("object-cover", className)} />;

/** Tiles of the navigation, overlay and feedback components, drawn at tile size like the rest of `Components / Web`. */
export const WEB_NAVIGATION_PREVIEWS: Record<string, ReactNode> = {
  "web/speed-dial": (
    <span className="flex flex-col items-end gap-1.5">
      {[NoteTextStrokeIcon, CameraStrokeIcon].map((Icon, i) => (
        <span key={c.dial[i]} className="flex items-center gap-1.5 pr-0.5">
          <span className="rounded-sm border border-line bg-bg px-1.5 text-caption-xs text-fg shadow-sm">{c.dial[i]}</span>
          <span className="flex size-6 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm">
            <Icon aria-hidden="true" className="size-3" />
          </span>
        </span>
      ))}
      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-fg shadow-md">
        <PlusStrokeIcon aria-hidden="true" className="size-4 rotate-45" />
      </span>
    </span>
  ),
  "web/action-bar": (
    <span className="flex items-center gap-1.5 rounded-md border border-line bg-bg p-1.5 pl-2 shadow-md">
      <Tiny className="font-medium">{c.selected}</Tiny>
      <span className="h-3.5 w-px bg-line" />
      <span className="flex items-center gap-1 px-1 text-caption-xs text-fg">
        <ArchiveStrokeIcon aria-hidden="true" className="size-3" />
        {c.archive}
      </span>
      <span className="h-3.5 w-px bg-line" />
      <CancelStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
    </span>
  ),
  "web/floating-toolbar": (
    <span className="flex w-full max-w-40 flex-col items-center gap-1.5">
      <span className="flex items-center gap-2 rounded-md border border-line bg-bg px-2 py-1 text-fg shadow-md">
        <TextBoldStrokeIcon aria-hidden="true" className="size-3" />
        <TextItalicStrokeIcon aria-hidden="true" className="size-3" />
        <span className="h-3 w-px bg-line" />
        <span className="flex items-center gap-1 text-caption-xs">
          <ChatCircleStrokeIcon aria-hidden="true" className="size-3" />
          {c.comment}
        </span>
      </span>
      <span className="text-center text-caption text-fg">
        <span className="bg-primary-subtle">{c.text}</span>
      </span>
    </span>
  ),
  "web/hold-to-confirm": (
    <span className="relative flex h-8 items-center gap-1.5 overflow-hidden rounded-md bg-danger-subtle px-3 text-caption font-medium text-danger">
      <TrashStrokeIcon aria-hidden="true" className="size-3.5" />
      {c.hold}
      <span className="absolute inset-0 flex items-center gap-1.5 bg-danger-solid px-3 text-primary-fg [clip-path:inset(0_45%_0_0)]">
        <TrashStrokeIcon aria-hidden="true" className="size-3.5" />
        {c.hold}
      </span>
    </span>
  ),
  "web/swipe-to-confirm": (
    <span className="flex h-9 w-40 items-center rounded-full border border-line bg-muted p-0.5">
      <span className="flex size-7.5 items-center justify-center rounded-full bg-primary text-primary-fg">
        <ArrowRightStrokeIcon aria-hidden="true" className="size-3.5" />
      </span>
      <span className="flex-1 pr-3 text-center text-caption text-fg-muted">{c.swipe}</span>
    </span>
  ),
  "web/swipe-row": (
    <span className="flex h-11 w-40 overflow-hidden rounded-md border border-line bg-bg">
      <span className="flex min-w-0 flex-1 flex-col justify-center px-2">
        <Tiny className="font-medium">{c.row.from}</Tiny>
        <Tiny className="text-fg-muted">{c.row.text}</Tiny>
      </span>
      <span className="flex w-12 flex-col items-center justify-center gap-0.5 bg-danger-solid text-caption-xs text-primary-fg">
        <TrashStrokeIcon aria-hidden="true" className="size-3" />
        {c.row.delete}
      </span>
    </span>
  ),
  "web/theme-toggle": (
    <span className="flex gap-0.5 rounded-lg bg-muted p-0.5">
      {[SunStrokeIcon, MoonStrokeIcon].map((Icon, i) => (
        <span
          key={c.themes[i]}
          className={cn("flex h-7 items-center gap-1.5 rounded-md px-2.5 text-caption font-medium text-fg-muted", i === 0 && "bg-bg text-fg shadow-sm")}
        >
          <Icon aria-hidden="true" className="size-3.5" />
          {c.themes[i]}
        </span>
      ))}
    </span>
  ),
  "web/filter-builder": (
    <span className={cn(card, "gap-1.5 p-2")}>
      <span className="flex w-fit items-center gap-1 rounded-sm border border-line px-1.5 text-caption-xs text-fg">
        {c.filter.match}
        <ChevronDownStrokeIcon aria-hidden="true" className="size-2 text-fg-muted" />
      </span>
      {c.filter.rows.map((row) => (
        <span key={row[0]} className="flex gap-1">
          {row.map((cell, i) => (
            <span key={cell} className={cn("truncate rounded-sm border border-line px-1.5 text-caption-xs text-fg", i !== 1 && "flex-1")}>
              {cell}
            </span>
          ))}
        </span>
      ))}
    </span>
  ),
  "web/image-cropper": (
    <span className="relative flex h-20 w-28 items-center justify-center overflow-hidden rounded-md">
      {picture("absolute inset-0 size-full")}
      <span className="relative size-14 rounded-full shadow-[0_0_0_100vmax_var(--color-material-scrim)] outline-2 outline-primary-fg" />
    </span>
  ),
  "web/notification-center": (
    <span className={cn(card, "gap-1.5 p-2")}>
      <span className="flex justify-end">
        <span className="relative text-fg">
          <BellStrokeIcon aria-hidden="true" className="size-4" />
          <span className="absolute -top-1 -right-1 flex size-3 items-center justify-center rounded-full bg-danger-solid text-caption-xs text-primary-fg">
            2
          </span>
        </span>
      </span>
      {c.notes.map((note) => (
        <span key={note} className="flex items-center gap-1.5">
          <span className="size-3.5 shrink-0 rounded-full bg-primary-subtle" />
          <Tiny className="flex-1">{note}</Tiny>
          <span className="size-1 rounded-full bg-primary" />
        </span>
      ))}
    </span>
  ),
  "web/status-indicator": (
    <span className="grid grid-cols-2 gap-x-6 gap-y-2.5">
      {(["success", "warning", "danger", "neutral"] as const).map((tone, i) => (
        <StatusIndicator key={tone} tone={tone} size="sm">
          {c.states[i]}
        </StatusIndicator>
      ))}
    </span>
  ),
  "web/usage-meter": (
    <span className="flex w-full max-w-40 flex-col gap-1.5">
      <span className="flex justify-between">
        <Tiny className="font-medium">{c.usage.label}</Tiny>
        <Tiny className="text-fg-muted">{c.usage.value}</Tiny>
      </span>
      <span className="h-1.5 overflow-hidden rounded-full bg-line">
        <span className="block h-full w-[88%] rounded-full bg-warning" />
      </span>
      <Tiny className="text-warning">{c.usage.left}</Tiny>
    </span>
  ),
  "web/countdown": (
    <span className="flex gap-1.5">
      {c.countdown.map(([value, unit]) => (
        <span key={unit} className="flex w-12 flex-col items-center rounded-md border border-line bg-bg py-1.5">
          <span className="text-h5 text-fg tabular-nums">{value}</span>
          <span className="text-caption-xs text-fg-muted">{unit}</span>
        </span>
      ))}
    </span>
  ),
  "web/lightbox": (
    <span className="flex w-40 items-center justify-between rounded-md border border-line bg-bg p-2">
      <ChevronLeftStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
      <span className="flex flex-col items-center gap-1">
        {picture("h-14 w-24 rounded-sm")}
        <span className="flex gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn("h-1.5 w-3 rounded-full bg-line", i === 0 && "bg-primary")} />
          ))}
        </span>
      </span>
      <ChevronRightStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
    </span>
  ),
  "web/morphing-dialog": (
    <span className="flex items-center gap-2">
      <span className="w-12 overflow-hidden rounded-sm border border-line bg-bg">
        {picture("h-8 w-full")}
        <Tiny className="px-1 py-0.5">{c.morph}</Tiny>
      </span>
      <ArrowRightStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
      <span className="w-24 overflow-hidden rounded-md border border-line bg-bg shadow-md">
        {picture("h-12 w-full")}
        <span className="flex flex-col gap-1 p-1.5">
          <Tiny className="font-medium">{c.morph}</Tiny>
          <span className="h-1 w-full rounded-full bg-muted" />
          <span className="h-1 w-2/3 rounded-full bg-muted" />
        </span>
      </span>
    </span>
  ),
  "web/coachmark": (
    <span className="flex flex-col items-center gap-2">
      <span className="rounded-sm bg-primary px-2 text-caption-xs text-primary-fg outline-2 outline-offset-2 outline-ring">{c.header.action}</span>
      <span className="flex w-36 flex-col rounded-md border border-line bg-bg p-2 shadow-md">
        <Tiny className="font-medium">{c.tour.title}</Tiny>
        <Tiny className="text-fg-muted">{c.tour.text}</Tiny>
        <span className="mt-1.5 flex items-center justify-between">
          <Tiny className="text-fg-muted">{c.tour.step}</Tiny>
          <span className="rounded-sm bg-primary px-1.5 text-caption-xs text-primary-fg">{c.tour.next}</span>
        </span>
      </span>
    </span>
  ),
  "web/page-header": (
    <span className="flex w-full max-w-44 flex-col gap-1 border-b border-line pb-2">
      <Tiny className="text-fg-muted">{c.header.crumb}</Tiny>
      <span className="flex items-center gap-1.5">
        <span className="truncate text-caption font-medium text-fg">{c.header.title}</span>
        <span className="flex-1" />
        <span className="shrink-0 rounded-sm bg-primary px-1.5 py-0.5 text-caption-xs text-primary-fg">{c.header.action}</span>
      </span>
      <span className="w-fit rounded-full bg-success-subtle px-1.5 text-caption-xs text-success">{c.header.status}</span>
    </span>
  ),
  "web/tree-view": (
    <span className={cn(card, "max-w-36 p-1.5")}>
      {[FolderOpenStrokeIcon, FolderOpenStrokeIcon, FileCodeStrokeIcon, FileTextStrokeIcon].map((Icon, i) => (
        <span
          key={c.tree[i]}
          style={{ paddingLeft: [4, 14, 24, 4][i] }}
          className={cn("flex h-5 items-center gap-1 rounded-sm text-fg-muted", i === 2 && "bg-primary-subtle text-link")}
        >
          <ChevronDownStrokeIcon aria-hidden="true" className={cn("size-2 shrink-0", i > 1 && "invisible")} />
          <Icon aria-hidden="true" className="size-2.5 shrink-0" />
          <Tiny className={cn(i === 2 && "text-link")}>{c.tree[i]}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/bottom-tab-bar": (
    <span className="flex w-44 justify-around rounded-md border border-line bg-bg py-1.5">
      {[HomeSolidIcon, MagnifyingStrokeIcon, ShoppingBagStrokeIcon, PersonStrokeIcon].map((Icon, i) => (
        <span key={c.tabs[i]} className={cn("flex flex-col items-center gap-0.5 text-caption-xs text-fg-muted", i === 0 && "text-link")}>
          <span className={cn("flex h-4.5 w-8 items-center justify-center rounded-full", i === 0 && "bg-primary-subtle")}>
            <Icon aria-hidden="true" className="size-3" />
          </span>
          {c.tabs[i]}
        </span>
      ))}
    </span>
  ),
  "web/dock": (
    <span className="flex h-11 items-end gap-1 rounded-lg border border-line bg-bg p-1.5 shadow-md">
      {[HomeStrokeIcon, ChatCircleStrokeIcon, CalendarStrokeIcon, ImageStrokeIcon, GearStrokeIcon].map((Icon, i) => (
        <span key={i} className={cn("flex items-center justify-center rounded-md bg-muted text-fg [&_svg]:size-1/2", ["size-7", "size-8.5", "size-10", "size-8.5", "size-7"][i])}>
          <Icon aria-hidden="true" />
        </span>
      ))}
    </span>
  ),
  "web/scroll-progress": (
    <span className={cn(card, "relative h-20 max-w-36 overflow-hidden")}>
      <span className="h-0.75 w-3/5 bg-primary" />
      <span className="flex flex-col gap-1.5 p-2.5">
        {["w-1/2 bg-line-strong", "w-full bg-muted", "w-full bg-muted", "w-3/4 bg-muted", "w-full bg-muted"].map((line, i) => (
          <span key={i} className={cn("h-1 rounded-full", line)} />
        ))}
      </span>
      <span className="absolute right-1.5 bottom-1.5 flex size-5 items-center justify-center rounded-full border border-primary bg-bg text-fg">
        <ArrowUpStrokeIcon aria-hidden="true" className="size-2.5" />
      </span>
    </span>
  ),
};
