import {
  ArrowClockwiseStrokeIcon,
  ArrowDownStrokeIcon,
  ArrowRightStrokeIcon,
  ArrowUpStrokeIcon,
  BrainStrokeIcon,
  CalendarStrokeIcon,
  FileStrokeIcon,
  FileTextStrokeIcon,
  GearStrokeIcon,
  HomeStrokeIcon,
  UploadStrokeIcon,
  UsersStrokeIcon,
  CheckStrokeIcon,
  ChevronDownStrokeIcon,
  ChevronLeftStrokeIcon,
  ChevronRightStrokeIcon,
  CopyStrokeIcon,
  CancelStrokeIcon,
  FolderStrokeIcon,
  HeartStrokeIcon,
  InfoStrokeIcon,
  PencilStrokeIcon,
  PlusStrokeIcon,
  MagnifyingStrokeIcon,
  ShareStrokeIcon,
  ShieldCheckStrokeIcon,
  SparkleStrokeIcon,
  StarStrokeIcon,
  ThumbDownStrokeIcon,
  ThumbUpStrokeIcon,
  TrashStrokeIcon,
  WrenchStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContextMeter } from "@/components/ui/context-meter";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { FieldBox, Panel, Range, Row, Segments, Tiny, Track } from "./parts";

const c = catalog.web;
const MENU_ICONS = [PencilStrokeIcon, CopyStrokeIcon, ShareStrokeIcon, TrashStrokeIcon];
const BARS = [40, 65, 50, 80, 60, 90];

/** The assistant's round mark and lines of text, for the AI chat tiles. */
const reply = (
  <span className="flex w-full gap-1.5">
    <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-link">
      <SparkleStrokeIcon aria-hidden="true" className="size-2.5" />
    </span>
    <span className="flex flex-1 flex-col gap-1 pt-1">
      <span className="h-1.5 w-full rounded-full bg-muted" />
      <span className="h-1.5 w-2/3 rounded-full bg-muted" />
    </span>
  </span>
);
const bubble = <span className="self-end rounded-md bg-muted px-2 py-1 text-caption-xs text-fg">{c.chat.question}</span>;

/** Figma `Components / Web` tiles: each Lite web component drawn at tile size. */
export const WEB_PREVIEWS: Record<string, ReactNode> = {
  "web/button": <Button size="sm">{c.button}</Button>,
  "web/icon-button": (
    <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-fg">
      <StarStrokeIcon aria-hidden="true" className="size-4" />
    </span>
  ),
  "web/toggle": (
    <span className="flex h-8 items-center gap-1.5 rounded-md px-3 text-small text-fg">
      <HeartStrokeIcon aria-hidden="true" className="size-4" />
      {c.favorite}
    </span>
  ),
  "web/toggle-group": <Segments items={c.views} className="w-40" />,
  "web/input": <FieldBox className="max-w-40">{c.email}</FieldBox>,
  "web/select": (
    <FieldBox className="max-w-40 justify-between">
      {c.plan}
      <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5" />
    </FieldBox>
  ),
  "web/textarea": <FieldBox className="h-12 max-w-40 items-start py-1.5">{c.about}</FieldBox>,
  "web/date-picker": (
    <FieldBox className="max-w-40 text-fg">
      <CalendarStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      {c.date}
    </FieldBox>
  ),
  "web/checkbox": (
    <span className="flex items-center gap-2 text-small text-fg">
      <span className="flex size-4 items-center justify-center rounded-sm bg-primary text-primary-fg">
        <CheckStrokeIcon aria-hidden="true" className="size-3" />
      </span>
      {c.checkbox}
    </span>
  ),
  "web/radio-group": (
    <span className="flex items-center gap-2 text-small text-fg">
      <span className="size-4 rounded-full border border-line-strong bg-bg" />
      {c.monthly}
    </span>
  ),
  "web/switch": (
    <span className="flex items-center gap-2 text-small text-fg">
      <Track on />
      {c.notifications}
    </span>
  ),
  "web/slider": <Range value={60} className="max-w-36" />,
  "web/field": (
    <span className="flex w-full max-w-40 flex-col gap-1">
      <Tiny className="font-medium">{c.emailLabel}</Tiny>
      <FieldBox>{c.email}</FieldBox>
      <Tiny className="text-fg-muted">{c.emailHint}</Tiny>
    </span>
  ),
  "web/badge": <Badge size="md">{c.badge}</Badge>,
  "web/progress": (
    <span className="flex w-full max-w-36 flex-col gap-1.5">
      <span className="flex justify-between">
        <Tiny>{c.uploading}</Tiny>
        <Tiny className="text-fg-muted">{c.percent}</Tiny>
      </span>
      <Progress value={60} />
    </span>
  ),
  "web/spinner": <Spinner />,
  "web/skeleton": (
    <span className="flex w-full max-w-36 flex-col gap-2">
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </span>
  ),
  "web/empty-state": (
    <span className="flex flex-col items-center gap-1 text-center">
      <span className="flex size-5 items-center justify-center rounded-full bg-muted text-fg-muted">
        <FolderStrokeIcon aria-hidden="true" className="size-3" />
      </span>
      <Tiny className="font-medium">{c.empty.title}</Tiny>
      <Tiny className="text-fg-muted">{c.empty.text}</Tiny>
      <span className="mt-0.5 rounded-sm bg-primary px-2 py-0.5 text-caption-xs text-primary-fg">{c.empty.action}</span>
    </span>
  ),
  "web/alert": (
    <span className="flex w-full max-w-40 gap-1.5 rounded-md border border-info/30 bg-info-subtle p-2">
      <InfoStrokeIcon aria-hidden="true" className="size-3 shrink-0 text-info" />
      <span className="min-w-0">
        <Tiny className="font-medium">{c.alert.title}</Tiny>
        <Tiny className="text-fg-muted">{c.alert.text}</Tiny>
      </span>
    </span>
  ),
  "web/toast": (
    <Panel className="flex w-full max-w-40 items-center gap-2 p-2">
      <span className="min-w-0 flex-1">
        <Tiny className="font-medium">{c.toast.title}</Tiny>
        <Tiny className="text-fg-muted">{c.toast.text}</Tiny>
      </span>
      <Tiny className="shrink-0">{c.toast.action}</Tiny>
      <CancelStrokeIcon aria-hidden="true" className="size-2.5 shrink-0 text-fg-muted" />
    </Panel>
  ),
  "web/tooltip": (
    <span className="flex flex-col items-center">
      <span className="rounded-md bg-fg px-2 py-1 text-caption font-medium text-bg">{c.tooltip}</span>
      <span className="size-0 border-x-4 border-t-4 border-x-transparent border-t-fg" />
    </span>
  ),
  "web/tabs": (
    <span className="flex w-full max-w-40 border-b border-line">
      {c.tabs.map((tab, i) => (
        <span key={tab} className={cn("-mb-px flex-1 border-b-2 py-1 text-center text-caption-xs", i === 0 ? "border-fg text-fg" : "border-transparent text-fg-muted")}>
          {tab}
        </span>
      ))}
    </span>
  ),
  "web/breadcrumb": (
    <span className="flex items-center gap-1 text-caption-xs text-fg-muted">
      {c.breadcrumb.map((item, i) => (
        <span key={item} className={cn("flex items-center gap-1", i === c.breadcrumb.length - 1 && "text-fg")}>
          {i > 0 && <ChevronRightStrokeIcon aria-hidden="true" className="size-2" />}
          {item}
        </span>
      ))}
    </span>
  ),
  "web/pagination": (
    <span className="flex items-center gap-1.5 text-caption-xs text-fg">
      <span className="text-fg-muted">{c.pagination.prev}</span>
      {c.pagination.pages.map((page, i) => (
        <span key={page} className={cn("flex size-4 items-center justify-center rounded-sm", i === 1 && "border border-line")}>
          {page}
        </span>
      ))}
      <span>{c.pagination.next}</span>
    </span>
  ),
  "web/stepper": (
    <span className="flex w-full max-w-40 items-center gap-1">
      {c.steps.map((step, i) => (
        <span key={step} className="flex flex-1 items-center gap-1">
          <span className={cn("size-2 shrink-0 rounded-full", i === 0 ? "bg-primary" : "border border-line-strong")} />
          <Tiny className={i === 0 ? "" : "text-fg-muted"}>{step}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/dropdown-menu": (
    <Panel className="w-28 py-1">
      {c.menu.map((item, i) => (
        <Row
          key={item.label}
          icon={MENU_ICONS[i]}
          label={item.label}
          trail={item.kbd}
          className={cn(i === 1 && "bg-muted", i === c.menu.length - 1 && "text-danger [&>span:last-child]:text-danger")}
        />
      ))}
    </Panel>
  ),
  "web/command": (
    <Panel className="w-36 overflow-hidden">
      <span className="flex items-center gap-1 border-b border-line px-2 py-1">
        <MagnifyingStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
        <Tiny className="text-fg-subtle">{c.command.placeholder}</Tiny>
      </span>
      <Tiny className="px-2 pt-1 text-fg-muted">{c.command.group}</Tiny>
      {c.command.items.map((item, i) => (
        <Row key={item} label={item} className={cn("h-4", i === 0 && "bg-muted")} />
      ))}
    </Panel>
  ),
  "web/card": (
    <Panel className="flex w-32 flex-col gap-0.5 p-2 shadow-sm">
      <Tiny className="font-medium">{c.card.title}</Tiny>
      <Tiny className="text-fg-muted">{c.card.text}</Tiny>
      <span className="mt-1 text-caption-sm font-semibold text-fg">{c.card.price}</span>
      <span className="mt-1 self-start rounded-sm bg-primary px-1.5 py-0.5 text-caption-xs text-primary-fg">{c.card.action}</span>
    </Panel>
  ),
  "web/accordion": (
    <span className="flex w-full max-w-40 flex-col">
      {c.accordion.map((question, i) => (
        <span key={question} className="flex items-center justify-between gap-1 border-b border-line py-1">
          <Tiny>{question}</Tiny>
          <ChevronDownStrokeIcon aria-hidden="true" className={cn("size-2.5 shrink-0 text-fg-muted", i === 0 && "rotate-180")} />
        </span>
      ))}
    </span>
  ),
  "web/data-table": (
    <span className="w-full max-w-40 overflow-hidden rounded-sm border border-line text-caption-xs">
      {[c.table.head, ...c.table.rows].map((row, r) => (
        <span key={row[0]} className={cn("grid grid-cols-3 gap-1 px-1.5 py-0.5", r === 0 ? "bg-surface text-fg-muted" : "border-t border-line text-fg")}>
          {row.map((cell, i) => (
            <span key={cell} className={cn("truncate", i === 2 && "text-right")}>
              {cell}
            </span>
          ))}
        </span>
      ))}
    </span>
  ),
  "web/chart": (
    <span className="flex w-full max-w-36 flex-col gap-1">
      <Tiny className="text-fg-muted">{c.chart}</Tiny>
      <span className="flex h-12 items-end gap-1.5 border-b border-line">
        {BARS.map((height) => (
          <span key={height} className="flex-1 rounded-t-sm bg-primary" style={{ height: `${height}%` }} />
        ))}
      </span>
    </span>
  ),
  "web/code-block": (
    <span className="flex w-full max-w-40 flex-col gap-0.5 rounded-sm border border-line bg-surface p-2 font-mono text-caption-xs text-fg">
      {c.code.map((line) => (
        <span key={line} className="truncate">
          {line}
        </span>
      ))}
    </span>
  ),
  "web/avatar": (
    <span className="flex -space-x-1.5">
      {[...c.avatars, c.more].map((initials) => (
        <span key={initials} className="flex size-7 items-center justify-center rounded-full border-2 border-bg bg-primary-subtle text-caption-sm font-medium text-link">
          {initials}
        </span>
      ))}
    </span>
  ),
  "web/button-group": (
    <span className="flex overflow-hidden rounded-md border border-line text-caption text-fg">
      {c.buttonGroup.map((item, i) => (
        <span key={item} className={cn("px-2.5 py-1", i > 0 && "border-l border-line", i === 1 && "bg-muted")}>
          {item}
        </span>
      ))}
    </span>
  ),
  "web/link": (
    <span className="flex items-center gap-1 text-small text-link underline decoration-link/40 underline-offset-4">
      {c.link}
      <ArrowRightStrokeIcon aria-hidden="true" className="size-3.5" />
    </span>
  ),
  "web/combobox": (
    <span className="flex w-full max-w-36 flex-col gap-1">
      <FieldBox className="justify-between border-primary text-fg">
        {c.combobox.value}
        <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      </FieldBox>
      <Panel className="py-1">
        {c.combobox.options.map((option, i) => (
          <Row key={option} label={option} className={cn("h-4", i === 0 && "bg-muted")} trail={i === 0 ? <CheckStrokeIcon aria-hidden="true" className="size-2.5" /> : undefined} />
        ))}
      </Panel>
    </span>
  ),
  "web/input-otp": (
    <span className="flex items-center gap-1">
      {c.otp.map((digit, i) => (
        <span key={i} className={cn("flex size-6 items-center justify-center rounded-sm border bg-bg text-caption text-fg", i === 3 ? "border-primary" : "border-line", i === 3 && "ml-1.5")}>
          {digit}
        </span>
      ))}
    </span>
  ),
  "web/file-upload": (
    <span className="flex w-full max-w-40 flex-col items-center gap-0.5 rounded-md border border-dashed border-line-strong bg-bg px-2 py-2.5 text-center">
      <UploadStrokeIcon aria-hidden="true" className="size-3.5 text-fg-muted" />
      <Tiny className="font-medium">{c.upload.title}</Tiny>
      <Tiny className="text-fg-muted">{c.upload.hint}</Tiny>
    </span>
  ),
  "web/label": (
    <span className="flex items-center gap-0.5 text-small font-medium text-fg">
      {c.label}
      <span className="text-danger">*</span>
    </span>
  ),
  "web/dialog": (
    <Panel className="flex w-36 flex-col gap-0.5 p-2">
      <Tiny className="font-medium">{c.dialog.title}</Tiny>
      <Tiny className="text-fg-muted">{c.dialog.text}</Tiny>
      <FieldBox className="mt-1 h-4" />
      <span className="mt-1.5 flex justify-end gap-1">
        <span className="rounded-sm border border-line px-1.5 py-0.5 text-caption-xs text-fg">{c.dialog.cancel}</span>
        <span className="rounded-sm bg-primary px-1.5 py-0.5 text-caption-xs text-primary-fg">{c.dialog.action}</span>
      </span>
    </Panel>
  ),
  "web/alert-dialog": (
    <Panel className="flex w-36 flex-col gap-0.5 p-2">
      <Tiny className="font-medium">{c.alertDialog.title}</Tiny>
      <Tiny className="text-fg-muted">{c.alertDialog.text}</Tiny>
      <span className="mt-1.5 flex justify-end gap-1">
        <span className="rounded-sm border border-line px-1.5 py-0.5 text-caption-xs text-fg">{c.alertDialog.cancel}</span>
        <span className="rounded-sm bg-danger-solid px-1.5 py-0.5 text-caption-xs text-primary-fg">{c.alertDialog.action}</span>
      </span>
    </Panel>
  ),
  "web/sheet": (
    <span className="flex h-20 w-40 justify-end overflow-hidden rounded-md border border-line bg-muted">
      <span className="flex w-20 flex-col gap-1 border-l border-line bg-bg p-2 shadow-md">
        <Tiny className="font-medium">{c.sheet.title}</Tiny>
        {c.sheet.options.map((option, i) => (
          <span key={option} className="flex items-center gap-1">
            <span className={cn("size-2 shrink-0 rounded-sm", i === 0 ? "bg-primary" : "border border-line-strong")} />
            <Tiny>{option}</Tiny>
          </span>
        ))}
      </span>
    </span>
  ),
  "web/popover": (
    <span className="flex flex-col items-center gap-1">
      <span className="rounded-sm border border-line bg-bg px-2 py-0.5 text-caption-xs text-fg">{c.popover.title}</span>
      <Panel className="flex w-32 flex-col gap-1 p-2">
        {c.popover.rows.map(([key, value]) => (
          <span key={key} className="flex items-center gap-1">
            <Tiny className="w-8 shrink-0 text-fg-muted">{key}</Tiny>
            <FieldBox className="h-4 text-fg">{value}</FieldBox>
          </span>
        ))}
      </Panel>
    </span>
  ),
  "web/hover-card": (
    <Panel className="flex w-36 flex-col gap-1 p-2">
      <span className="flex items-center gap-1.5">
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-caption-xs font-medium text-link">{c.hoverCard.initials}</span>
        <span className="min-w-0">
          <Tiny className="font-medium">{c.hoverCard.name}</Tiny>
          <Tiny className="text-fg-muted">{c.hoverCard.handle}</Tiny>
        </span>
      </span>
      <Tiny>{c.hoverCard.text}</Tiny>
    </Panel>
  ),
  "web/context-menu": (
    <span className="relative flex h-20 w-40 items-start justify-start rounded-md border border-dashed border-line-strong p-2">
      <Tiny className="text-fg-muted">{c.contextMenu.area}</Tiny>
      <Panel className="absolute top-6 left-12 w-20 py-1">
        {c.contextMenu.items.map((item, i) => (
          <Row key={item} label={item} className={cn("h-4", i === 0 && "bg-muted")} />
        ))}
      </Panel>
    </span>
  ),
  "web/navigation-menu": (
    <span className="flex items-center gap-1 text-caption-xs text-fg">
      {c.navigationMenu.map((item, i) => (
        <span key={item} className={cn("flex items-center gap-0.5 rounded-sm px-1.5 py-1", i === 0 && "bg-muted")}>
          {item}
          {i === 0 && <ChevronDownStrokeIcon aria-hidden="true" className="size-2" />}
        </span>
      ))}
    </span>
  ),
  "web/sidebar": (
    <span className="flex h-20 w-28 flex-col gap-0.5 rounded-md border border-line bg-surface p-1.5">
      {c.sidebar.map((item, i) => {
        const Icon = [HomeStrokeIcon, FolderStrokeIcon, UsersStrokeIcon, GearStrokeIcon][i];
        return <Row key={item} icon={Icon} label={item} className={cn("h-4 rounded-sm", i === 1 && "bg-muted font-medium")} />;
      })}
    </span>
  ),
  "web/table": (
    <span className="w-full max-w-40 text-caption-xs">
      {[c.table.head, ...c.table.rows].map((row, r) => (
        <span key={row[0]} className={cn("grid grid-cols-3 gap-1 border-b border-line py-0.5", r === 0 ? "text-fg-muted" : "text-fg")}>
          {row.map((cell, i) => (
            <span key={cell} className={cn("truncate", i === 2 && "text-right")}>
              {cell}
            </span>
          ))}
        </span>
      ))}
    </span>
  ),
  "web/collapsible": (
    <span className="flex w-full max-w-36 flex-col gap-1">
      <span className="flex items-center justify-between">
        <Tiny className="font-medium">{c.collapsible.title}</Tiny>
        <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5 rotate-180 text-fg-muted" />
      </span>
      {c.collapsible.rows.map((row) => (
        <span key={row} className="flex items-center gap-1 rounded-sm border border-line px-1.5 py-0.5">
          <FileStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
          <Tiny>{row}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/kbd": (
    <span className="flex items-center gap-1">
      {c.kbd.map((key) => (
        <span key={key} className="flex h-6 min-w-6 items-center justify-center rounded-sm border border-line bg-surface px-1.5 font-mono text-caption text-fg shadow-sm">
          {key}
        </span>
      ))}
    </span>
  ),
  "web/separator": (
    <span className="flex flex-col items-center gap-2">
      <span className="h-px w-32 bg-line" />
      <span className="flex h-4 items-center gap-2 text-caption-xs text-fg">
        {c.separator.map((item, i) => (
          <span key={item} className="flex h-full items-center gap-2">
            {i > 0 && <span className="h-full w-px bg-line" />}
            {item}
          </span>
        ))}
      </span>
    </span>
  ),
  "web/aspect-ratio": (
    <span className="flex aspect-video w-32 items-center justify-center rounded-md bg-primary-subtle text-caption font-semibold text-link">{c.ratio}</span>
  ),
  "web/scroll-area": (
    <span className="flex h-20 w-36 gap-1 rounded-md border border-line p-1.5">
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        {c.scroll.map((item) => (
          <Tiny key={item}>{item}</Tiny>
        ))}
      </span>
      <span className="flex w-1 flex-col rounded-full bg-muted">
        <span className="h-1/2 rounded-full bg-line-strong" />
      </span>
    </span>
  ),
  "web/resizable": (
    <span className="flex h-16 w-40 overflow-hidden rounded-md border border-line text-caption-xs text-fg-muted">
      <span className="flex w-3/5 items-center justify-center">{c.resizable[0]}</span>
      <span className="relative w-px bg-line">
        <span className="absolute top-1/2 left-1/2 h-3 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line bg-bg" />
      </span>
      <span className="flex flex-1 items-center justify-center">{c.resizable[1]}</span>
    </span>
  ),
  "web/prompt-input": (
    <span className="flex w-full max-w-40 flex-col gap-2 rounded-lg border border-line-strong bg-bg p-2">
      <Tiny className="text-fg-subtle">{c.chat.ask}</Tiny>
      <span className="flex items-center justify-between text-fg-muted">
        <PlusStrokeIcon aria-hidden="true" className="size-3" />
        <span className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-fg">
          <ArrowUpStrokeIcon aria-hidden="true" className="size-2.5" />
        </span>
      </span>
    </span>
  ),
  "web/message": (
    <span className="flex w-full max-w-40 flex-col gap-2">
      {bubble}
      {reply}
    </span>
  ),
  "web/conversation": (
    <span className="relative flex w-full max-w-40 flex-col gap-2 rounded-md border border-line bg-bg p-2">
      {bubble}
      {reply}
      <span className="flex size-4 items-center justify-center self-center rounded-full border border-line bg-bg text-fg shadow-md">
        <ArrowDownStrokeIcon aria-hidden="true" className="size-2.5" />
      </span>
    </span>
  ),
  "web/conversation-list": (
    <span className="flex w-32 flex-col gap-1 rounded-md border border-line bg-surface p-1.5">
      <span className="flex h-5 items-center gap-1 rounded-sm border border-line bg-bg px-1.5">
        <PlusStrokeIcon aria-hidden="true" className="size-2.5 text-fg" />
        <Tiny>{c.chat.newChat}</Tiny>
      </span>
      <Tiny className="px-1.5 text-fg-muted">{c.chat.today}</Tiny>
      {c.chat.conversations.map((title, i) => (
        <Tiny key={title} className={cn("rounded-sm px-1.5 py-0.5", i === 0 && "bg-muted font-medium")}>
          {title}
        </Tiny>
      ))}
    </span>
  ),
  "web/message-actions": (
    <span className="flex items-center gap-1 text-fg-muted">
      {[CopyStrokeIcon, ThumbUpStrokeIcon, ThumbDownStrokeIcon, ArrowClockwiseStrokeIcon].map((ActionIcon, i) => (
        <span key={i} className={cn("flex size-7 items-center justify-center rounded-md", i === 1 && "bg-primary-subtle text-link")}>
          <ActionIcon aria-hidden="true" className="size-4" />
        </span>
      ))}
    </span>
  ),
  "web/branch-switcher": (
    <span className="flex items-center gap-2 text-caption text-fg-muted">
      <ChevronLeftStrokeIcon aria-hidden="true" className="size-4 text-fg" />
      {c.chat.place}
      <ChevronRightStrokeIcon aria-hidden="true" className="size-4 text-fg" />
    </span>
  ),
  "web/typing-indicator": <TypingIndicator className="animate-none *:*:animate-none" />,
  "web/suggestions": (
    <span className="flex flex-col items-center gap-1.5">
      {c.chat.suggestions.map((text) => (
        <span key={text} className="flex h-6 items-center rounded-full border border-line bg-bg px-2.5 text-caption text-fg">
          {text}
        </span>
      ))}
    </span>
  ),
  "web/reasoning": (
    <span className="flex items-center gap-1.5 text-caption text-fg-muted">
      <BrainStrokeIcon aria-hidden="true" className="size-4" />
      {c.chat.thought}
      <ChevronDownStrokeIcon aria-hidden="true" className="size-3" />
    </span>
  ),
  "web/tool-call": (
    <span className="flex w-full max-w-40 items-center gap-2 rounded-md border border-line bg-bg p-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-muted text-fg-muted">
        <WrenchStrokeIcon aria-hidden="true" className="size-3" />
      </span>
      <span className="min-w-0 flex-1">
        <Tiny className="font-medium">{c.chat.tool.name}</Tiny>
        <Tiny className="text-fg-muted">{c.chat.tool.details}</Tiny>
      </span>
      <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
    </span>
  ),
  "web/approval": (
    <span className="flex w-full max-w-40 flex-col gap-2 rounded-md border border-line bg-bg p-2">
      <span className="flex items-center gap-1.5">
        <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-warning-subtle text-warning">
          <ShieldCheckStrokeIcon aria-hidden="true" className="size-3" />
        </span>
        <Tiny className="font-medium">{c.chat.approval.title}</Tiny>
      </span>
      <span className="flex items-center justify-end gap-1.5">
        <Tiny>{c.chat.approval.deny}</Tiny>
        <span className="rounded-sm bg-primary px-2 py-0.5 text-caption-xs text-primary-fg">{c.chat.approval.allow}</span>
      </span>
    </span>
  ),
  "web/clarifying-question": (
    <span className="flex w-full max-w-40 flex-col gap-1.5 rounded-md border border-line bg-bg p-2">
      <Tiny className="font-medium">{c.chat.clarifying.question}</Tiny>
      {c.chat.clarifying.answers.map((text, i) => (
        <span key={text} className={cn("flex h-5 items-center gap-1.5 rounded-sm border px-1.5", i === 0 ? "border-primary bg-primary-subtle" : "border-line")}>
          <Tiny className="flex-1">{text}</Tiny>
          {i === 0 && <CheckStrokeIcon aria-hidden="true" className="size-2.5 text-link" />}
        </span>
      ))}
    </span>
  ),
  "web/sources": (
    <span className="flex h-8 items-center gap-2 rounded-full border border-line bg-bg px-2.5 text-caption text-fg">
      <span className="flex -space-x-1.5">
        {c.chat.sources.icons.map((letter, i) => (
          <span
            key={letter}
            className={cn(
              "flex size-5 items-center justify-center rounded-full border border-bg text-caption-sm font-medium",
              ["bg-primary-subtle text-link", "bg-success-subtle text-success", "bg-warning-subtle text-warning"][i],
            )}
          >
            {letter}
          </span>
        ))}
      </span>
      {c.chat.sources.count}
    </span>
  ),
  "web/attachment": (
    <span className="flex w-36 items-center gap-2 rounded-md border border-line bg-bg p-1.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-muted text-fg-muted">
        <FileTextStrokeIcon aria-hidden="true" className="size-3.5" />
      </span>
      <span className="min-w-0 flex-1">
        <Tiny className="font-medium">{c.chat.file.name}</Tiny>
        <Tiny className="text-fg-muted">{c.chat.file.details}</Tiny>
      </span>
      <CancelStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
    </span>
  ),
  "web/model-picker": (
    <span className="flex flex-col items-start gap-1">
      <span className="flex items-center gap-1 px-1 text-caption font-medium text-fg">
        {c.chat.model}
        <ChevronDownStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
      </span>
      <Panel className="w-28 p-1">
        {c.chat.models.map((name, i) => (
          <Row
            key={name}
            label={name}
            className={cn("rounded-sm", i === 0 && "bg-muted")}
            trail={i === 0 && <CheckStrokeIcon aria-hidden="true" className="size-2.5 text-link" />}
          />
        ))}
      </Panel>
    </span>
  ),
  "web/context-meter": <ContextMeter used={64_000} total={200_000} />,
};
