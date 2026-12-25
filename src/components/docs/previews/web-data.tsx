import {
  ArrowDownStrokeIcon,
  ArrowUpStrokeIcon,
  CancelStrokeIcon,
  CaretLeftRightStrokeIcon,
  CheckStrokeIcon,
  ChevronLeftStrokeIcon,
  ChevronRightStrokeIcon,
  FileTextStrokeIcon,
  FolderSolidIcon,
  FullscreenEnterStrokeIcon,
  HeartStrokeIcon,
  MinusStrokeIcon,
  PlaySolidIcon,
  SmileyStrokeIcon,
  TagStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { personColors } from "@/components/ui/data-utils";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { Panel, Row, Tiny } from "./parts";

const c = catalog.web.data;
const WAVE = [30, 55, 80, 45, 95, 60, 35, 75, 50, 90, 40, 65, 30, 55, 25];

/** A round picture with initials, 16px. */
function Face({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-caption-xs font-medium text-link", className)}>{children}</span>;
}
const Line = ({ className }: { className?: string }) => <span className={cn("block h-1.5 rounded-full bg-muted", className)} />;

/** Tiles of the data and collaboration components. */
export const webDataPreviews = {
  "web/timeline": (
    <span className="flex w-32 flex-col">
      {c.timeline.map((label, i) => (
        <span key={label} className="flex gap-2">
          <span className="flex flex-col items-center">
            <span className={cn("mt-0.5 size-2 rounded-full", i === 1 ? "bg-primary ring-2 ring-primary-subtle" : i === 2 ? "border border-line-strong bg-bg" : "bg-fg-muted")} />
            {i < 2 && <span className="my-0.5 h-4 w-px bg-line-strong" />}
          </span>
          <Tiny className={cn("leading-3", i === 1 && "font-semibold")}>{label}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/carousel": (
    <span className="flex flex-col items-center gap-2">
      <span className="flex items-center gap-1.5 text-fg-muted">
        <ChevronLeftStrokeIcon aria-hidden="true" className="size-3" />
        <span className="h-14 w-24 rounded-md bg-primary-subtle" />
        <ChevronRightStrokeIcon aria-hidden="true" className="size-3" />
      </span>
      <span className="flex gap-1">
        <span className="h-1.5 w-3.5 rounded-full bg-primary" />
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
      </span>
    </span>
  ),
  "web/rolling-number": (
    <span className="flex items-center text-h3 text-fg tabular-nums">
      {c.rolling.start}
      <span className="flex h-12 flex-col justify-center overflow-hidden rounded-sm bg-muted px-1 leading-6">
        <span className="opacity-30">{c.rolling.digits[0]}</span>
        <span>{c.rolling.digits[1]}</span>
        <span className="opacity-30">{c.rolling.digits[2]}</span>
      </span>
    </span>
  ),
  "web/image-compare": (
    <span className="relative flex h-18 w-32 overflow-hidden rounded-md">
      <span className="w-1/2 bg-(--liteds-blue-200)" />
      <span className="w-1/2 bg-(--liteds-blue-900)" />
      <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-(--liteds-white)" />
      <span className="absolute top-1/2 left-1/2 flex size-5 -translate-1/2 items-center justify-center rounded-full bg-(--liteds-white) text-(--liteds-neutral-900) shadow-sm">
        <CaretLeftRightStrokeIcon aria-hidden="true" className="size-3" />
      </span>
    </span>
  ),
  "web/key-value-list": (
    <span className="flex w-36 flex-col divide-y divide-line">
      {c.facts.map(([label, value]) => (
        <span key={label} className="flex justify-between py-1 text-caption-xs">
          <span className="text-fg-muted">{label}</span>
          <span className="font-medium text-fg">{value}</span>
        </span>
      ))}
    </span>
  ),
  "web/comparison-table": (
    <span className="grid w-40 grid-cols-[1fr_auto_auto] overflow-hidden rounded-md border border-line bg-bg text-caption-xs text-fg">
      <span className="border-b border-line" />
      {c.plans.names.map((name) => (
        <span key={name} className="w-10 border-b border-line py-1 text-center font-semibold">
          {name}
        </span>
      ))}
      {c.plans.rows.map((row, i) => (
        <span key={row} className="contents">
          <span className="px-2 py-1">{row}</span>
          <span className="flex items-center justify-center text-fg-muted">{i === 0 ? <CheckStrokeIcon aria-hidden="true" className="size-2.5 text-link" /> : <MinusStrokeIcon aria-hidden="true" className="size-2.5" />}</span>
          <span className="flex items-center justify-center">
            <CheckStrokeIcon aria-hidden="true" className="size-2.5 text-link" />
          </span>
        </span>
      ))}
    </span>
  ),
  "web/json-viewer": (
    <span className="flex w-32 flex-col rounded-md border border-line bg-bg p-2 font-mono text-caption-xs text-fg-muted">
      <span>{"{"}</span>
      {c.json.map(([key, value], i) => (
        <span key={key} className="pl-2">
          <span className="text-fg">{key}</span>: <span className={i ? "text-link" : "text-success"}>{value}</span>
        </span>
      ))}
      <span>{"}"}</span>
    </span>
  ),
  "web/audio-player": (
    <span className="flex w-36 items-center gap-2 rounded-full border border-line bg-bg p-1.5 pr-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg">
        <PlaySolidIcon aria-hidden="true" className="size-3" />
      </span>
      <span className="flex h-5 flex-1 items-center gap-0.5">
        {WAVE.map((height, i) => (
          <span key={i} className={cn("flex-1 rounded-full", i < 6 ? "bg-primary" : "bg-line-strong")} style={{ height: `${height}%` }} />
        ))}
      </span>
    </span>
  ),
  "web/video-player": (
    <span className="relative flex h-20 w-36 items-center justify-center rounded-md bg-(--liteds-neutral-900) text-(--liteds-white)">
      <PlaySolidIcon aria-hidden="true" className="size-5" />
      <span className="absolute inset-x-2 bottom-1.5 flex items-center gap-1.5">
        <span className="h-0.5 flex-1 rounded-full bg-(--liteds-white)/30">
          <span className="block h-full w-1/3 rounded-full bg-(--liteds-white)" />
        </span>
        <FullscreenEnterStrokeIcon aria-hidden="true" className="size-2.5" />
      </span>
    </span>
  ),
  "web/org-chart": (
    <span className="flex flex-col items-center">
      <Panel className="flex items-center gap-1 px-1.5 py-1 shadow-none">
        <Face>{c.org[0]}</Face>
        <Line className="w-8" />
      </Panel>
      <span className="h-2 w-px bg-line-strong" />
      <span className="h-px w-16 bg-line-strong" />
      <span className="flex gap-2">
        {c.org.slice(1).map((initials) => (
          <span key={initials} className="flex flex-col items-center">
            <span className="h-2 w-px bg-line-strong" />
            <Panel className="flex items-center gap-1 px-1.5 py-1 shadow-none">
              <Face>{initials}</Face>
              <Line className="w-6" />
            </Panel>
          </span>
        ))}
      </span>
    </span>
  ),
  "web/leaderboard": (
    <span className="flex w-36 flex-col gap-1">
      {c.leaders.map(([name, score], i) => (
        <span key={name} className={cn("flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-caption-xs text-fg", i === 1 && "bg-primary-subtle")}>
          <span className={cn("flex size-3.5 items-center justify-center rounded-full", ["bg-(--liteds-amber-400) text-(--liteds-amber-950)", "bg-(--liteds-neutral-300) text-(--liteds-neutral-900)", "bg-(--liteds-amber-700) text-(--liteds-white)"][i])}>
            {i + 1}
          </span>
          <span className="flex-1">{name}</span>
          <span className="font-semibold tabular-nums">{score}</span>
        </span>
      ))}
    </span>
  ),
  "web/sortable-list": (
    <span className="flex w-32 flex-col gap-1">
      {c.sortable.map((label, i) => (
        <span key={label} className={cn("flex h-6 items-center gap-1.5 rounded-sm border bg-bg px-1.5 text-caption-xs text-fg", i === 1 ? "translate-x-1.5 border-line-strong shadow-md" : "border-line")}>
          <span className="text-fg-muted">⠿</span>
          <span className="flex-1">{label}</span>
          <ArrowUpStrokeIcon aria-hidden="true" className="size-2 text-fg-muted" />
          <ArrowDownStrokeIcon aria-hidden="true" className="size-2 text-fg-muted" />
        </span>
      ))}
    </span>
  ),
  "web/event-calendar": (
    <span className="grid w-36 grid-cols-7 overflow-hidden rounded-md border border-line bg-bg text-caption-xs text-fg">
      {Array.from({ length: 21 }, (_, i) => (
        <span key={i} className="flex h-6 flex-col items-center gap-0.5 border-r border-b border-line pt-0.5">
          <span className={cn("leading-none", i === 9 && "font-semibold text-link")}>{i + 1}</span>
          {[3, 9, 17].includes(i) && <span className={cn("h-1 w-3 rounded-full", i === 9 ? "bg-link" : i === 3 ? "bg-success" : "bg-warning")} />}
        </span>
      ))}
    </span>
  ),
  "web/gantt": (
    <span className="relative flex w-36 flex-col gap-2 rounded-md border border-line bg-bg p-2">
      <span className="absolute inset-y-0 left-1/2 w-px bg-danger" />
      <span className="h-2.5 w-1/3 rounded-sm bg-success-subtle" />
      <span className="ml-[30%] h-2.5 w-2/5 rounded-sm bg-primary-subtle">
        <span className="block h-full w-1/2 rounded-sm bg-link" />
      </span>
      <span className="ml-[60%] h-2.5 w-1/4 rounded-sm bg-warning-subtle" />
      <span className="ml-[90%] size-2 rotate-45 bg-danger" />
    </span>
  ),
  "web/kanban": (
    <span className="flex gap-1.5">
      {c.kanban.map((title, i) => (
        <span key={title} className="flex h-20 w-12 flex-col gap-1 rounded-sm bg-muted p-1">
          <Tiny className="font-medium">{title}</Tiny>
          {Array.from({ length: 3 - i }, (_, j) => (
            <span key={j} className={cn("h-4 rounded-sm border border-line bg-bg", i === 1 && j === 0 && "rotate-3 shadow-md")} />
          ))}
        </span>
      ))}
    </span>
  ),
  "web/file-manager": (
    <Panel className="flex w-36 flex-col py-1">
      {c.files.map((name, i) => (
        <Row key={name} icon={i < 2 ? FolderSolidIcon : FileTextStrokeIcon} label={name} className={cn(i === 0 && "bg-muted", i < 2 && "[&_svg]:text-link")} />
      ))}
    </Panel>
  ),
  "web/editable-grid": (
    <span className="grid w-36 grid-cols-3 rounded-sm border border-line bg-bg text-caption-xs text-fg">
      {c.grid.map((text, i) => (
        <span key={i} className={cn("flex h-5 items-center border-line px-1.5", i % 3 && "border-l", i > 2 && "border-t", i < 3 && "bg-surface text-fg-muted", i === 4 && "shadow-[inset_0_0_0_1.5px_var(--color-link)]")}>
          {text}
        </span>
      ))}
    </span>
  ),
  "web/swipe-deck": (
    <span className="flex items-center gap-3">
      <CancelStrokeIcon aria-hidden="true" className="size-4 text-danger" />
      <span className="relative h-20 w-14">
        <span className="absolute inset-0 translate-y-1.5 scale-90 rounded-md border border-line bg-bg" />
        <span className="absolute inset-0 flex rotate-6 items-center justify-center rounded-md border border-line bg-bg text-h3 shadow-md">{c.deck}</span>
      </span>
      <HeartStrokeIcon aria-hidden="true" className="size-4 text-success" />
    </span>
  ),
  "web/comment-thread": (
    <Panel className="flex w-36 flex-col gap-2 p-2">
      {c.comments.map(([initials, text], i) => (
        <span key={initials} className={cn("flex items-center gap-1.5", i && "pl-3")}>
          <Face>{initials}</Face>
          <Tiny>{text}</Tiny>
        </span>
      ))}
    </Panel>
  ),
  "web/activity-feed": (
    <span className="flex w-36 flex-col gap-2">
      {c.activity.map(([initials, name, text]) => (
        <span key={initials} className="flex items-center gap-1.5">
          <Face>{initials}</Face>
          <Tiny className="text-fg-muted">
            <span className="font-medium text-fg">{name}</span> {text}
          </Tiny>
        </span>
      ))}
    </span>
  ),
  "web/reaction-bar": (
    <span className="flex items-center gap-1.5 text-caption">
      {c.reactions.map(([emoji, count], i) => (
        <span key={emoji} className={cn("flex h-6 items-center gap-1 rounded-full border px-2 text-caption-xs font-medium", i === 0 ? "border-primary bg-primary-subtle text-link" : "border-line bg-bg text-fg-muted")}>
          <span className="text-caption">{emoji}</span>
          {count}
        </span>
      ))}
      <span className="flex size-6 items-center justify-center rounded-full border border-line bg-bg text-fg-muted">
        <SmileyStrokeIcon aria-hidden="true" className="size-3" />
      </span>
    </span>
  ),
  "web/presence-bar": (
    <span className="flex items-center gap-2">
      {c.presence.map((initials, i) => (
        <span
          key={initials}
          className="flex size-7 items-center justify-center rounded-full border-2 border-bg bg-primary-subtle text-caption-xs font-semibold text-link"
          style={{ boxShadow: `0 0 0 2px ${[personColors.blue, personColors.red, personColors.green][i]}` }}
        >
          {initials}
        </span>
      ))}
      <span className="flex size-7 items-center justify-center rounded-full bg-muted text-caption-xs font-semibold text-fg-muted">{c.presenceMore}</span>
    </span>
  ),
  "web/live-cursors": (
    <span className="relative h-20 w-36 rounded-md border border-line bg-bg">
      {c.cursors.map((name, i) => (
        <span key={name} className={cn("absolute flex items-start", i ? "top-10 left-16" : "top-3 left-4")}>
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3" style={{ fill: i ? personColors.green : personColors.red }}>
            <path d="M2.2 1.2 17.4 8c.9.4.8 1.7-.1 2l-6 1.7-2.7 5.7c-.4.9-1.7.8-2-.2L1 2.5c-.2-.8.5-1.6 1.2-1.3Z" />
          </svg>
          <span className="mt-2 rounded-sm px-1 text-caption-xs text-(--liteds-white)" style={{ background: i ? personColors.green : personColors.red }}>
            {name}
          </span>
        </span>
      ))}
    </span>
  ),
  "web/version-history": (
    <Panel className="flex w-36 flex-col gap-0.5 p-1">
      {c.versions.map((label, i) => (
        <Row key={label} icon={i === 1 ? TagStrokeIcon : undefined} label={label} className={cn("rounded-sm", i === 1 && "bg-primary-subtle font-medium")} />
      ))}
    </Panel>
  ),
};
