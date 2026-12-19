import {
  CalendarStrokeIcon,
  CheckStrokeIcon,
  ChevronDownStrokeIcon,
  ChevronRightStrokeIcon,
  CopyStrokeIcon,
  CancelStrokeIcon,
  FolderStrokeIcon,
  HeartStrokeIcon,
  InfoStrokeIcon,
  PencilStrokeIcon,
  MagnifyingStrokeIcon,
  ShareStrokeIcon,
  StarStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { FieldBox, Panel, Range, Row, Segments, Tiny, Track } from "./parts";

const c = catalog.web;
const MENU_ICONS = [PencilStrokeIcon, CopyStrokeIcon, ShareStrokeIcon, TrashStrokeIcon];
const BARS = [40, 65, 50, 80, 60, 90];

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
  "web/radio": (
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
  "web/menu": (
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
  "web/avatar-group": (
    <span className="flex -space-x-1.5">
      {[...c.avatars, c.more].map((initials) => (
        <span key={initials} className="flex size-7 items-center justify-center rounded-full border-2 border-bg bg-primary-subtle text-caption-sm font-medium text-link">
          {initials}
        </span>
      ))}
    </span>
  ),
};
