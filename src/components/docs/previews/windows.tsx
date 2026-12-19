import {
  ChevronDownStrokeIcon,
  ChevronRightStrokeIcon,
  ChevronUpStrokeIcon,
  CopyStrokeIcon,
  FileStrokeIcon,
  FolderStrokeIcon,
  HomeStrokeIcon,
  InfoStrokeIcon,
  MenuStrokeIcon,
  ShareStrokeIcon,
  StarStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { FieldBox, Panel, Range, Row, Tiny } from "./parts";

const c = catalog.windows;
const MENU_ICONS = [CopyStrokeIcon, FileStrokeIcon, ShareStrokeIcon, TrashStrokeIcon];
const NAV_ICONS = [HomeStrokeIcon, FileStrokeIcon, ShareStrokeIcon, TrashStrokeIcon];

/** A Fluent field: a 1px box with a stronger bottom edge. */
const fluentField = "h-5 rounded-sm border-line border-b-line-strong";

/** Figma `Components / Windows` tiles: Fluent shapes (small radius, underlined fields, flyouts) in Lite color. */
export const WINDOWS_PREVIEWS: Record<string, ReactNode> = {
  "windows/button": <span className="rounded-sm bg-primary px-3 py-1 text-body text-primary-fg">{c.save}</span>,
  "windows/toggle-button": (
    <span className="flex h-8 items-center gap-2 rounded-sm border border-line bg-bg px-3 text-body text-fg shadow-sm">
      <StarStrokeIcon aria-hidden="true" className="size-4" />
      {c.favorite}
    </span>
  ),
  "windows/split-button": (
    <span className="flex h-8 items-stretch rounded-sm border border-line bg-bg text-body text-fg">
      <span className="flex items-center px-3">{c.newNote}</span>
      <span className="flex items-center border-l border-line px-2">
        <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5" />
      </span>
    </span>
  ),
  "windows/text-box": (
    <span className="flex w-full max-w-36 flex-col gap-0.5">
      <Tiny>{c.displayName}</Tiny>
      <FieldBox className={fluentField}>{c.namePlaceholder}</FieldBox>
    </span>
  ),
  "windows/combo-box": (
    <span className="flex w-full max-w-36 flex-col gap-0.5">
      <Tiny>{c.language}</Tiny>
      <FieldBox className={cn(fluentField, "justify-between text-fg")}>
        {c.english}
        <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      </FieldBox>
    </span>
  ),
  "windows/check-box": (
    <span className="flex items-center gap-2 text-body text-fg">
      <span className="size-4 rounded-sm border border-line-strong bg-bg" />
      {c.startup}
    </span>
  ),
  "windows/radio-button": (
    <span className="flex items-center gap-2 text-h4 text-fg">
      <span className="size-5 rounded-full border border-fg-muted" />
      {c.light}
    </span>
  ),
  "windows/toggle-switch": (
    <span className="flex flex-col gap-1 text-body text-fg">
      {c.sync}
      <span className="flex items-center gap-2">
        <span className="flex h-5 w-10 items-center rounded-full border border-fg-muted px-1">
          <span className="size-3 rounded-full bg-fg-muted" />
        </span>
        <span className="text-fg-muted">{c.off}</span>
      </span>
    </span>
  ),
  "windows/slider": <Range value={60} className="max-w-36" thumb="size-3 rounded-full border-4 border-primary bg-bg shadow-sm" />,
  "windows/number-box": (
    <span className="flex w-full max-w-36 flex-col gap-0.5">
      <Tiny>{c.copies}</Tiny>
      <FieldBox className={cn(fluentField, "justify-between text-fg")}>
        {c.copiesValue}
        <span className="flex gap-1 text-fg-muted">
          <ChevronUpStrokeIcon aria-hidden="true" className="size-2.5" />
          <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5" />
        </span>
      </FieldBox>
    </span>
  ),
  "windows/info-bar": (
    <span className="flex w-full max-w-40 items-center gap-1 rounded-sm border border-line bg-info-subtle px-1.5 py-1 text-caption-xs text-fg">
      <InfoStrokeIcon aria-hidden="true" className="size-2.5 shrink-0 text-info" />
      <span className="flex-1 truncate font-semibold">{c.infoBar.title}</span>
      <span className="shrink-0 rounded-sm border border-line bg-bg px-1">{c.infoBar.action}</span>
    </span>
  ),
  "windows/progress-bar": <Range value={60} thumb="hidden" className="h-0.5 max-w-36" />,
  "windows/progress-ring": <span className="size-6 rounded-full border-2 border-transparent border-t-primary border-r-primary" />,
  "windows/content-dialog": (
    <Panel className="w-36 overflow-hidden">
      <span className="flex flex-col gap-0.5 p-2">
        <Tiny className="font-semibold">{c.dialog.title}</Tiny>
        <Tiny className="text-fg-muted">{c.dialog.text}</Tiny>
      </span>
      <span className="grid grid-cols-2 gap-1 bg-surface p-1.5 text-center text-caption-xs">
        <span className="rounded-sm bg-primary text-primary-fg">{c.dialog.action}</span>
        <span className="rounded-sm border border-line bg-bg text-fg">{c.dialog.cancel}</span>
      </span>
    </Panel>
  ),
  "windows/flyout": (
    <Panel className="flex w-32 flex-col gap-0.5 p-2">
      <Tiny className="font-semibold">{c.flyout.title}</Tiny>
      <Tiny className="text-fg-muted">{c.flyout.text}</Tiny>
      <span className="mt-1 self-start rounded-sm bg-primary px-2 text-caption-xs text-primary-fg">{c.flyout.action}</span>
    </Panel>
  ),
  "windows/menu-flyout": (
    <Panel className="w-28 p-1">
      {c.menu.map((item, i) => (
        <Row key={item.label} icon={MENU_ICONS[i]} label={item.label} trail={item.kbd} className={cn("h-4 rounded-sm", i === 1 && "bg-muted")} />
      ))}
    </Panel>
  ),
  "windows/tooltip": <Panel className="rounded-sm px-3 py-1.5 text-body text-fg">{c.tooltip}</Panel>,
  "windows/navigation-view": (
    <span className="flex w-24 flex-col gap-0.5">
      <MenuStrokeIcon aria-hidden="true" className="ml-1 size-2.5 text-fg-muted" />
      {c.navigation.map((item, i) => (
        <Row key={item} icon={NAV_ICONS[i]} label={item} className={cn("relative h-4 rounded-sm px-1", i === 1 && "bg-muted before:absolute before:left-0 before:h-2 before:w-0.5 before:rounded-full before:bg-primary")} />
      ))}
    </span>
  ),
  "windows/title-bar": (
    <span className="flex w-full max-w-40 items-center gap-1 bg-surface px-1.5 py-1 text-caption-xs text-fg">
      <span className="size-1.5 rounded-sm bg-primary" />
      <span className="flex-1">{c.titleBar}</span>
      <span className="flex gap-2 text-fg-muted">
        <span>–</span>
        <span>□</span>
        <span>×</span>
      </span>
    </span>
  ),
  "windows/breadcrumb-bar": (
    <span className="flex items-center gap-1 text-caption-xs text-fg-muted">
      {c.breadcrumb.map((item, i) => (
        <span key={item} className={cn("flex items-center gap-1", i === c.breadcrumb.length - 1 && "font-semibold text-fg")}>
          {i > 0 && <ChevronRightStrokeIcon aria-hidden="true" className="size-2" />}
          {item}
        </span>
      ))}
    </span>
  ),
  "windows/selector-bar": (
    <span className="flex gap-3 text-caption-xs">
      {c.selector.map((item, i) => (
        <span key={item} className={cn("flex flex-col items-center gap-0.5", i === 0 ? "text-fg" : "text-fg-muted")}>
          {item}
          <span className={cn("h-0.5 w-3 rounded-full", i === 0 ? "bg-primary" : "bg-transparent")} />
        </span>
      ))}
    </span>
  ),
  "windows/list-item": (
    <span className="flex w-full max-w-40 items-center gap-1.5 rounded-sm bg-bg px-2 py-1 text-caption-xs text-fg">
      <FolderStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
      <span className="flex-1">{c.listItem.title}</span>
      <span className="text-fg-muted">{c.listItem.meta}</span>
    </span>
  ),
  "windows/expander": (
    <span className="flex w-full max-w-40 items-center gap-1.5 rounded-sm border border-line bg-bg px-2 py-1.5">
      <span className="min-w-0 flex-1">
        <Tiny>{c.expander.title}</Tiny>
        <Tiny className="text-fg-muted">{c.expander.text}</Tiny>
      </span>
      <ChevronDownStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
    </span>
  ),
  "windows/person-picture": <span className="flex size-10 items-center justify-center rounded-full bg-muted text-body font-semibold text-fg">{c.person}</span>,
};
