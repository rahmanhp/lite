import {
  BellStrokeIcon,
  ChevronLeftStrokeIcon,
  ChevronRightStrokeIcon,
  CopyStrokeIcon,
  HeartStrokeIcon,
  HomeStrokeIcon,
  InfoStrokeIcon,
  MinusStrokeIcon,
  MoonStrokeIcon,
  PersonStrokeIcon,
  PlusStrokeIcon,
  MagnifyingStrokeIcon,
  ShareStrokeIcon,
  TextAaStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { Panel, Range, Row, Segments, Tiny, Track } from "./parts";

const c = catalog.ios;
const TAB_ICONS = [HomeStrokeIcon, MagnifyingStrokeIcon, PersonStrokeIcon];
const LIST_ICONS = [InfoStrokeIcon, TextAaStrokeIcon, MoonStrokeIcon];
const MENU_ICONS = [CopyStrokeIcon, ShareStrokeIcon, HeartStrokeIcon];

/** Figma `Components / iOS and iPadOS` tiles: Apple shapes (pills, grouped lists, sheets) in Lite color. */
export const IOS_PREVIEWS: Record<string, ReactNode> = {
  "ios/button": <span className="rounded-lg bg-primary px-5 py-2.5 text-body font-semibold text-primary-fg">{c.continue}</span>,
  "ios/icon-button": <PlusStrokeIcon aria-hidden="true" className="size-6 text-link" />,
  "ios/segmented-control": <Segments items={c.segments} className="w-36 rounded-lg" item="rounded-md" />,
  "ios/toggle": <Track className="h-8 w-13" thumb="size-7" />,
  "ios/stepper": (
    <span className="flex h-8 items-center rounded-lg bg-muted text-fg">
      <MinusStrokeIcon aria-hidden="true" className="mx-3 size-4" />
      <span className="h-4 w-px bg-line-strong" />
      <PlusStrokeIcon aria-hidden="true" className="mx-3 size-4" />
    </span>
  ),
  "ios/slider": <Range value={55} className="max-w-36" thumb="size-4 rounded-full bg-bg shadow-md" />,
  "ios/text-field": (
    <span className="flex w-full max-w-40 flex-col gap-1">
      <Tiny className="text-fg-muted">{c.emailLabel}</Tiny>
      <span className="rounded-md bg-muted px-2 py-1 text-caption-xs text-fg-subtle">{c.email}</span>
    </span>
  ),
  "ios/search-field": (
    <span className="flex w-full max-w-40 items-center gap-1 rounded-md bg-muted px-2 py-1 text-caption-xs text-fg-muted">
      <MagnifyingStrokeIcon aria-hidden="true" className="size-2.5" />
      {c.search}
    </span>
  ),
  "ios/picker": (
    <span className="flex w-full max-w-40 items-center justify-between rounded-md bg-bg px-2 py-1.5 text-caption-xs text-fg shadow-sm">
      {c.language}
      <span className="flex items-center gap-0.5 text-fg-muted">
        {c.english}
        <ChevronRightStrokeIcon aria-hidden="true" className="size-2.5" />
      </span>
    </span>
  ),
  "ios/date-picker": (
    <span className="flex w-full max-w-40 items-center justify-between rounded-md bg-bg px-2 py-1.5 text-caption-xs text-fg shadow-sm">
      {c.starts}
      <span className="flex gap-1">
        <span className="rounded-sm bg-muted px-1">{c.date}</span>
        <span className="rounded-sm bg-muted px-1">{c.time}</span>
      </span>
    </span>
  ),
  "ios/progress-view": (
    <span className="flex w-full max-w-36 flex-col gap-1.5">
      <Tiny className="text-fg-muted">{c.uploading}</Tiny>
      <Range value={40} thumb="hidden" className="h-0.5" />
    </span>
  ),
  "ios/activity-indicator": (
    <span className="relative size-6">
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 left-1/2 h-2 w-0.5 origin-[50%_12px] -translate-x-1/2 rounded-full bg-fg-muted"
          style={{ rotate: `${i * 45}deg`, opacity: 0.25 + i * 0.1 }}
        />
      ))}
    </span>
  ),
  "ios/badge": <span className="flex size-6 items-center justify-center rounded-full bg-danger-solid text-small font-medium text-primary-fg">{c.badge}</span>,
  "ios/page-control": (
    <span className="flex gap-2">
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("size-2 rounded-full", i === 0 ? "bg-fg" : "bg-line-strong")} />
      ))}
    </span>
  ),
  "ios/alert": (
    <Panel className="w-32 overflow-hidden rounded-lg text-center">
      <span className="flex flex-col gap-0.5 p-2">
        <Tiny className="font-semibold">{c.alert.title}</Tiny>
        <Tiny className="whitespace-normal text-fg-muted">{c.alert.text}</Tiny>
      </span>
      <span className="grid grid-cols-2 border-t border-line text-caption-xs">
        <span className="py-1 text-link">{c.alert.cancel}</span>
        <span className="border-l border-line py-1 font-semibold text-danger">{c.alert.action}</span>
      </span>
    </Panel>
  ),
  "ios/action-sheet": (
    <span className="flex w-32 flex-col gap-1 text-center text-caption-xs">
      <Panel className="overflow-hidden rounded-lg">
        <Tiny className="py-1 text-fg-muted">{c.actionSheet.title}</Tiny>
        {c.actionSheet.items.map((item) => (
          <span key={item} className="block border-t border-line py-0.5 text-link">
            {item}
          </span>
        ))}
        <span className="block border-t border-line py-0.5 text-danger">{c.actionSheet.destructive}</span>
      </Panel>
      <Panel className="rounded-lg py-0.5 font-semibold text-link">{c.actionSheet.cancel}</Panel>
    </span>
  ),
  "ios/sheet": (
    <Panel className="mt-6 h-20 w-32 rounded-b-none">
      <span className="flex items-center justify-between px-2 py-1 text-caption-xs">
        <span className="text-link">{c.sheet.cancel}</span>
        <span className="font-semibold text-fg">{c.sheet.title}</span>
        <span className="font-semibold text-link">{c.sheet.done}</span>
      </span>
      <span className="mx-2 mt-1 flex flex-col gap-1">
        <span className="h-1 w-full rounded-full bg-muted" />
        <span className="h-1 w-3/4 rounded-full bg-muted" />
      </span>
    </Panel>
  ),
  "ios/context-menu": (
    <Panel className="w-28 overflow-hidden rounded-lg">
      {c.contextMenu.map((item, i) => {
        const Icon = MENU_ICONS[i];
        return <Row key={item} label={item} trail={<Icon aria-hidden="true" className="size-2.5" />} className="border-b border-line" />;
      })}
      <Row label={c.delete} trail={<TrashStrokeIcon aria-hidden="true" className="size-2.5 text-danger" />} className="text-danger" />
    </Panel>
  ),
  "ios/navigation-bar": (
    <Panel className="w-36 rounded-md px-2 py-1.5 shadow-sm">
      <span className="flex items-center gap-0.5 text-caption-xs text-link">
        <ChevronLeftStrokeIcon aria-hidden="true" className="size-2.5" />
        {c.back}
      </span>
      <span className="mt-1 block text-small font-semibold text-fg">{c.notes}</span>
    </Panel>
  ),
  "ios/tab-bar": (
    <span className="flex w-36 justify-around rounded-md border-t border-line bg-bg py-1.5">
      {c.tabs.map((tab, i) => {
        const Icon = TAB_ICONS[i];
        return (
          <span key={tab} className={cn("flex flex-col items-center gap-0.5 text-caption-xs", i === 0 ? "text-link" : "text-fg-muted")}>
            <Icon aria-hidden="true" className="size-3" />
            {tab}
          </span>
        );
      })}
    </span>
  ),
  "ios/list-row": (
    <span className="flex w-full max-w-40 items-center gap-1.5 rounded-md bg-bg px-2 py-1.5 text-caption-xs text-fg shadow-sm">
      <span className="flex size-4 items-center justify-center rounded-sm bg-primary text-primary-fg">
        <BellStrokeIcon aria-hidden="true" className="size-2.5" />
      </span>
      <span className="flex-1">{c.row}</span>
      <ChevronRightStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
    </span>
  ),
  "ios/inset-grouped-list": (
    <span className="flex w-full max-w-40 flex-col gap-0.5">
      <Tiny className="px-2 text-fg-muted uppercase">{c.list.header}</Tiny>
      <span className="overflow-hidden rounded-md bg-bg shadow-sm">
        {c.list.rows.map((row, i) => {
          const Icon = LIST_ICONS[i];
          return (
            <span key={row} className={cn("flex items-center gap-1.5 px-2 py-1 text-caption-xs text-fg", i > 0 && "border-t border-line")}>
              <span className="flex size-3.5 items-center justify-center rounded-sm bg-primary text-primary-fg">
                <Icon aria-hidden="true" className="size-2" />
              </span>
              <span className="flex-1">{row}</span>
              {i === 1 && <span className="text-fg-muted">{c.list.on}</span>}
              {i === 2 && <Track on className="h-3 w-5 p-px" thumb="size-2.5" />}
            </span>
          );
        })}
      </span>
      <Tiny className="px-2 text-fg-muted">{c.list.footer}</Tiny>
    </span>
  ),
};
