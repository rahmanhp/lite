import {
  ArrowLeftStrokeIcon,
  CalendarStrokeIcon,
  CheckStrokeIcon,
  CopyStrokeIcon,
  HeartStrokeIcon,
  HomeStrokeIcon,
  MailboxStrokeIcon,
  PlusStrokeIcon,
  MagnifyingStrokeIcon,
  ShareStrokeIcon,
  StarStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { Panel, Range, Row, Tiny } from "./parts";

const c = catalog.android;
const MENU_ICONS = [CopyStrokeIcon, ShareStrokeIcon, TrashStrokeIcon];
const SHEET_ICONS = [ShareStrokeIcon, CopyStrokeIcon, StarStrokeIcon, TrashStrokeIcon];
const NAV_ICONS = [HomeStrokeIcon, MagnifyingStrokeIcon, MailboxStrokeIcon];

/** Figma `Components / Android` tiles: Material shapes (pills, FAB, outlined fields) in Lite color. */
export const ANDROID_PREVIEWS: Record<string, ReactNode> = {
  "android/button": <span className="rounded-full bg-primary px-5 py-2 text-body font-medium text-primary-fg">{c.continue}</span>,
  "android/fab": (
    <span className="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link shadow-md">
      <PlusStrokeIcon aria-hidden="true" className="size-6" />
    </span>
  ),
  "android/icon-button": <HeartStrokeIcon aria-hidden="true" className="size-6 text-fg" />,
  "android/segmented-button": (
    <span className="flex w-36 overflow-hidden rounded-full border border-line-strong text-caption-xs">
      {c.segments.map((item, i) => (
        <span key={item} className={cn("flex flex-1 items-center justify-center gap-0.5 py-1", i === 0 ? "bg-primary-subtle text-link" : "border-l border-line-strong text-fg")}>
          {i === 0 && <CheckStrokeIcon aria-hidden="true" className="size-2.5" />}
          {item}
        </span>
      ))}
    </span>
  ),
  "android/chip": (
    <span className="flex h-8 items-center gap-2 rounded-md border border-line-strong px-3 text-small text-fg">
      <CalendarStrokeIcon aria-hidden="true" className="size-4 text-link" />
      {c.chip}
    </span>
  ),
  "android/menu": (
    <Panel className="w-28 rounded-sm py-1">
      {c.menu.map((item, i) => (
        <Row key={item} icon={MENU_ICONS[i]} label={item} className={cn("h-6", i === 1 && "bg-muted")} />
      ))}
    </Panel>
  ),
  "android/text-field": (
    <span className="flex w-full max-w-40 flex-col gap-0.5">
      <span className="flex h-7 items-center rounded-sm border border-line-strong px-2 text-caption-xs text-fg-muted">{c.emailLabel}</span>
      <Tiny className="px-2 text-fg-muted">{c.emailHint}</Tiny>
    </span>
  ),
  "android/checkbox": (
    <span className="flex items-center gap-3 text-small text-fg">
      <span className="size-4 rounded-sm border-2 border-fg-muted" />
      {c.updates}
    </span>
  ),
  "android/radio-button": (
    <span className="flex items-center gap-3 text-h4 text-fg">
      <span className="size-6 rounded-full border-2 border-fg" />
      {c.light}
    </span>
  ),
  "android/switch": (
    <span className="flex h-8 w-13 items-center rounded-full border-2 border-fg-muted px-1">
      <span className="size-4 rounded-full bg-fg-muted" />
    </span>
  ),
  "android/slider": (
    <span className="flex w-full max-w-36 items-center gap-1">
      <span className="h-3 w-3/5 rounded-full bg-primary" />
      <span className="h-5 w-0.5 rounded-full bg-primary" />
      <span className="h-3 flex-1 rounded-full bg-primary-subtle" />
    </span>
  ),
  "android/snackbar": <span className="w-full max-w-40 rounded-sm bg-fg px-2 py-1.5 text-caption-xs text-bg shadow-md">{c.snackbar}</span>,
  "android/progress-indicator": <Range value={60} thumb="hidden" className="max-w-36 bg-primary-subtle" />,
  "android/badge": <span className="size-2 rounded-full bg-danger-solid" />,
  "android/dialog": (
    <Panel className="flex w-32 flex-col gap-1 rounded-xl p-3">
      <span className="text-caption font-medium text-fg">{c.dialog.title}</span>
      <Tiny className="whitespace-normal text-fg-muted">{c.dialog.text}</Tiny>
      <span className="flex justify-end gap-2 text-caption-xs text-link">
        <span>{c.dialog.cancel}</span>
        <span>{c.dialog.action}</span>
      </span>
    </Panel>
  ),
  "android/bottom-sheet": (
    <Panel className="mt-4 w-32 rounded-b-none rounded-t-xl pb-1">
      <span className="mx-auto my-1 block h-0.5 w-6 rounded-full bg-line-strong" />
      {c.sheet.map((item, i) => (
        <Row key={item} icon={SHEET_ICONS[i]} label={item} className="h-4" />
      ))}
    </Panel>
  ),
  "android/top-app-bar": (
    <span className="flex w-full max-w-40 items-center gap-2 rounded-sm bg-bg px-2 py-1.5 text-fg shadow-sm">
      <ArrowLeftStrokeIcon aria-hidden="true" className="size-3" />
      <span className="flex-1 text-caption-sm font-medium">{c.notes}</span>
      <MagnifyingStrokeIcon aria-hidden="true" className="size-3" />
    </span>
  ),
  "android/navigation-bar": (
    <span className="flex w-full max-w-40 justify-around rounded-sm bg-surface py-1.5">
      {c.nav.map((item, i) => {
        const Icon = NAV_ICONS[i];
        return (
          <span key={item} className="flex flex-col items-center gap-0.5 text-caption-xs text-fg-muted">
            <span className={cn("flex h-4 w-7 items-center justify-center rounded-full", i === 0 && "bg-primary-subtle text-link")}>
              <Icon aria-hidden="true" className="size-2.5" />
            </span>
            {item}
          </span>
        );
      })}
    </span>
  ),
  "android/navigation-drawer": (
    <Panel className="flex w-24 flex-col gap-0.5 rounded-r-xl rounded-l-none p-1.5">
      <Tiny className="px-1 text-fg-muted">{c.drawer.header}</Tiny>
      {c.drawer.items.map((item, i) => (
        <Row key={item} icon={MailboxStrokeIcon} label={item} className={cn("h-4 rounded-full px-1.5", i === 0 && "bg-primary-subtle text-link")} />
      ))}
    </Panel>
  ),
  "android/tabs": (
    <span className="flex w-full max-w-40 border-b border-line">
      {c.tabs.map((tab, i) => (
        <span key={tab} className={cn("flex flex-1 justify-center py-1 text-caption-xs", i === 0 ? "text-link" : "text-fg-muted")}>
          <span className={cn("-mb-1 border-b-2 pb-0.5", i === 0 ? "border-primary" : "border-transparent")}>{tab}</span>
        </span>
      ))}
    </span>
  ),
  "android/list-item": (
    <span className="flex w-full max-w-40 items-center gap-1.5 bg-bg px-2 py-1.5 text-caption-xs text-fg">
      <span className="flex size-4 items-center justify-center rounded-full bg-primary-subtle text-caption-xs text-link">{c.person.initials}</span>
      <span className="flex-1">{c.person.name}</span>
      <span className="text-fg-muted">{c.person.time}</span>
    </span>
  ),
  "android/card": (
    <span className="flex w-32 flex-col gap-0.5 rounded-lg border border-line bg-bg p-1.5">
      <span className="h-6 rounded-md bg-primary-subtle" />
      <Tiny className="mt-0.5 font-medium">{c.card.title}</Tiny>
      <Tiny className="text-fg-muted">{c.card.text}</Tiny>
      <span className="mt-0.5 flex gap-1 text-caption-xs">
        <span className="px-1 text-link">{c.card.cancel}</span>
        <span className="rounded-full bg-primary px-1.5 text-primary-fg">{c.card.action}</span>
      </span>
    </span>
  ),
  "android/divider": (
    <span className="flex w-full max-w-40 flex-col gap-2">
      <span className="h-1.5 w-3/4 rounded-full bg-muted" />
      <span className="h-px w-full bg-line" />
      <span className="h-1.5 w-1/2 rounded-full bg-muted" />
    </span>
  ),
};
