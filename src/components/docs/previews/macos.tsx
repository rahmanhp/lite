import {
  ChevronDownStrokeIcon,
  ChevronUpStrokeIcon,
  FolderStrokeIcon,
  PlusStrokeIcon,
  MagnifyingStrokeIcon,
  ShareStrokeIcon,
  SidebarSimpleStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { FieldBox, Panel, Range, Row, Segments, Tiny, Track } from "./parts";

const c = catalog.macos;

/** The up and down arrows of a Mac stepper or pop-up button. */
function Arrows({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col items-center justify-center rounded-sm border border-line bg-bg px-0.5", className)}>
      <ChevronUpStrokeIcon aria-hidden="true" className="size-2.5" />
      <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5" />
    </span>
  );
}

/** The window's close, minimize and zoom buttons. */
const lights = (
  <span className="flex gap-0.5">
    <span className="size-1.5 rounded-full bg-danger" />
    <span className="size-1.5 rounded-full bg-warning" />
    <span className="size-1.5 rounded-full bg-success" />
  </span>
);

/** Figma `Components / macOS` tiles: compact Mac controls and windows in Lite color. */
export const MACOS_PREVIEWS: Record<string, ReactNode> = {
  "macos/button": <span className="rounded-md bg-primary px-4 py-1.5 text-body text-primary-fg">{c.button}</span>,
  "macos/icon-button": <PlusStrokeIcon aria-hidden="true" className="size-5 text-fg" />,
  "macos/pop-up-button": (
    <span className="flex h-6 w-full max-w-36 items-center justify-between rounded-sm border border-line bg-bg pr-0.5 pl-2 text-caption-sm text-fg shadow-sm">
      {c.automatic}
      <Arrows className="border-0 [&_svg]:size-2" />
    </span>
  ),
  "macos/pull-down-button": (
    <span className="flex h-8 items-center gap-2 rounded-md border border-line bg-bg px-3 text-body text-fg shadow-sm">
      {c.actions}
      <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5" />
    </span>
  ),
  "macos/segmented-control": <Segments items={c.segments} className="w-36" />,
  "macos/text-field": <FieldBox className="h-5 max-w-36 rounded-sm">{c.name}</FieldBox>,
  "macos/search-field": (
    <span className="flex w-full max-w-36 items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-caption-xs text-fg-muted">
      <MagnifyingStrokeIcon aria-hidden="true" className="size-2.5" />
      {c.search}
    </span>
  ),
  "macos/checkbox": (
    <span className="flex items-center gap-1.5 text-small text-fg">
      <span className="size-3.5 rounded-sm border border-line-strong bg-bg" />
      {c.hidden}
    </span>
  ),
  "macos/radio-button": (
    <span className="flex items-center gap-1.5 text-small text-fg">
      <span className="size-3.5 rounded-full border border-line-strong bg-bg" />
      {c.automatic}
    </span>
  ),
  "macos/switch": <Track className="h-4 w-7" thumb="size-3" />,
  "macos/slider": <Range value={20} className="max-w-36" thumb="size-3 rounded-full border border-line bg-bg shadow-md" />,
  "macos/stepper": (
    <span className="flex items-stretch gap-1">
      <span className="flex h-7 w-12 items-center justify-end rounded-sm border border-line bg-bg px-2 text-body text-fg">{c.stepper}</span>
      <Arrows />
    </span>
  ),
  "macos/date-picker": (
    <span className="flex items-stretch gap-1">
      <span className="flex h-7 items-center rounded-sm border border-line bg-bg px-2 text-body text-fg">{c.date}</span>
      <Arrows />
    </span>
  ),
  "macos/progress-indicator": <Range value={60} thumb="hidden" className="max-w-36" />,
  "macos/badge": <span className="rounded-full bg-muted px-2 text-caption text-fg-muted">{c.badge}</span>,
  "macos/alert": (
    <Panel className="flex w-28 flex-col items-center gap-0.5 rounded-lg p-2 text-center">
      <span className="size-4 rounded-sm bg-fg" />
      <Tiny className="font-semibold">{c.alert.title}</Tiny>
      <Tiny className="whitespace-normal text-fg-muted">{c.alert.text}</Tiny>
      <span className="mt-1 w-full rounded-sm bg-primary py-0.5 text-caption-xs text-primary-fg">{c.alert.action}</span>
      <span className="w-full rounded-sm bg-muted py-0.5 text-caption-xs text-fg">{c.alert.cancel}</span>
    </Panel>
  ),
  "macos/sheet": (
    <Panel className="flex w-36 flex-col gap-1 rounded-t-none p-2">
      <Tiny className="font-semibold">{c.sheet.title}</Tiny>
      <Tiny className="text-fg-muted">{c.sheet.text}</Tiny>
      <span className="flex items-center gap-1">
        <Tiny className="text-fg-muted">{c.sheet.label}</Tiny>
        <FieldBox className="h-3.5 w-14 px-1">{c.sheet.value}</FieldBox>
      </span>
      <span className="flex justify-end gap-1 text-caption-xs">
        <span className="rounded-sm bg-muted px-1.5">{c.sheet.cancel}</span>
        <span className="rounded-sm bg-primary px-1.5 text-primary-fg">{c.sheet.action}</span>
      </span>
    </Panel>
  ),
  "macos/popover": (
    <Panel className="flex w-32 flex-col gap-0.5 rounded-lg p-2">
      <Tiny className="font-semibold">{c.popover.title}</Tiny>
      <Tiny className="whitespace-normal text-fg-muted">{c.popover.text}</Tiny>
      <span className="mt-1 self-start rounded-sm bg-primary px-1.5 py-0.5 text-caption-xs text-primary-fg">{c.popover.action}</span>
    </Panel>
  ),
  "macos/menu": (
    <Panel className="w-28 rounded-lg p-1">
      {c.menu.map((item, i) => (
        <Row key={item.label} label={item.label} trail={item.kbd} className={cn("h-4 rounded-sm", i === 1 && "bg-primary text-primary-fg [&>span:last-child]:text-primary-fg")} />
      ))}
      <span className="mx-2 my-0.5 block h-px bg-line" />
      <Row label={c.delete.label} trail={c.delete.kbd} className="h-4 text-danger" />
    </Panel>
  ),
  "macos/toolbar": (
    <Panel className="flex w-40 items-center gap-2 rounded-md px-2 py-1.5 shadow-sm">
      {lights}
      <SidebarSimpleStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      <Tiny className="flex-1 font-semibold">{c.toolbar}</Tiny>
      <PlusStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      <ShareStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      <MagnifyingStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
    </Panel>
  ),
  "macos/sidebar": (
    <Panel className="flex w-24 flex-col gap-0.5 rounded-md bg-surface p-1 shadow-sm">
      <Tiny className="px-1 text-fg-muted">{c.sidebar.header}</Tiny>
      {c.sidebar.items.map((item, i) => (
        <Row key={item} icon={FolderStrokeIcon} label={item} className={cn("h-3.5 rounded-sm px-1", i === 0 && "bg-primary text-primary-fg")} />
      ))}
      <Tiny className="mt-1 px-1 text-fg-muted">{c.sidebar.header2}</Tiny>
      {c.sidebar.folders.map((item) => (
        <Row key={item} icon={FolderStrokeIcon} label={item} className="h-3.5 px-1" />
      ))}
    </Panel>
  ),
  "macos/tab-view": (
    <span className="relative flex w-36 flex-col items-center">
      <Segments items={c.tabs} active={1} className="relative z-10 -mb-2 w-24 border border-line bg-bg p-0" item="py-0" selected="bg-primary text-primary-fg" />
      <span className="flex h-12 w-full flex-col gap-1 rounded-md border border-line bg-surface px-2 pt-4">
        <Tiny className="text-fg-muted">{c.remind}</Tiny>
        <FieldBox className="h-3.5 w-14 px-1">{c.automatic}</FieldBox>
      </span>
    </span>
  ),
  "macos/table": (
    <span className="w-full max-w-40 overflow-hidden rounded-sm border border-line bg-bg text-caption-xs">
      {[c.table.head, ...c.table.rows].map((row, r) => (
        <span key={row[0]} className={cn("grid grid-cols-[1.2fr_1.3fr_0.6fr] gap-1 px-1.5", r === 0 ? "border-b border-line text-fg-muted" : "text-fg", r === 2 && "bg-primary text-primary-fg", r > 0 && r % 2 === 1 && "bg-surface")}>
          {row.map((cell) => (
            <span key={cell} className="truncate">
              {cell}
            </span>
          ))}
        </span>
      ))}
    </span>
  ),
  "macos/disclosure-group": (
    <span className="flex w-full max-w-40 flex-col gap-0.5">
      <span className="flex items-center gap-0.5">
        <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
        <Tiny className="font-semibold">{c.disclosure.title}</Tiny>
      </span>
      {c.disclosure.rows.map((row) => (
        <span key={row} className="flex items-center gap-1 pl-3 text-caption-xs text-fg">
          <span className="size-2 rounded-sm border border-line-strong" />
          {row}
        </span>
      ))}
    </span>
  ),
};
