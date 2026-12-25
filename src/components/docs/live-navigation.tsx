"use client";

import {
  ArchiveStrokeIcon,
  BellStrokeIcon,
  CalendarStrokeIcon,
  CameraStrokeIcon,
  ChatCircleStrokeIcon,
  DownloadStrokeIcon,
  EnvelopeOpenStrokeIcon,
  EnvelopeStrokeIcon,
  FileCodeStrokeIcon,
  FileTextStrokeIcon,
  FolderOpenStrokeIcon,
  FolderStrokeIcon,
  GearStrokeIcon,
  HomeSolidIcon,
  HomeStrokeIcon,
  ImageStrokeIcon,
  LinkStrokeIcon,
  MagnifyingSolidIcon,
  MagnifyingStrokeIcon,
  MicrophoneStrokeIcon,
  NoteTextStrokeIcon,
  PersonSolidIcon,
  PersonStrokeIcon,
  PlusStrokeIcon,
  ShareStrokeIcon,
  ShoppingBagSolidIcon,
  ShoppingBagStrokeIcon,
  TextBoldStrokeIcon,
  TextItalicStrokeIcon,
  TrashStrokeIcon,
  UsersStrokeIcon,
} from "@liteds/icons-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Coachmark } from "@/components/ui/coachmark";
import { Countdown } from "@/components/ui/countdown";
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";
import { FloatingToolbar, FloatingToolbarButton, FloatingToolbarSeparator } from "@/components/ui/floating-toolbar";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { cropImage, ImageCropper, type CropArea } from "@/components/ui/image-cropper";
import { fill } from "@/components/ui/input-utils";
import { Lightbox } from "@/components/ui/lightbox";
import { NotificationCenter, NotificationList, type NotificationEntry } from "@/components/ui/notification-center";
import { PageHeader, PageHeaderBack, PageHeaderMeta } from "@/components/ui/page-header";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
import { SpeedDial } from "@/components/ui/speed-dial";
import { SwipeRow } from "@/components/ui/swipe-row";
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle, useTheme, type Theme } from "@/components/ui/theme-toggle";
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view";
import { UsageMeter } from "@/components/ui/usage-meter";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { THEME_KEY } from "@/lib/theme";

/**
 * Working demos of the navigation, overlay and feedback components, for the docs pages and the component preview. They
 * keep their own state and change nothing outside their stage, except the theme toggle, which switches this site.
 */

const Status = ({ children }: { children?: ReactNode }) => (
  <p role="status" className="text-center text-small text-fg-muted">
    {children}
  </p>
);

/** The files get their icons here, so the demo text stays plain data. */
function withIcons(items: readonly TreeViewItem[]): TreeViewItem[] {
  return items.map((item) => ({
    ...item,
    icon: item.children ? (open) => (open ? <FolderOpenStrokeIcon /> : <FolderStrokeIcon />) : item.id === "readme" ? <FileTextStrokeIcon /> : <FileCodeStrokeIcon />,
    children: item.children && withIcons(item.children),
  }));
}
const files = withIcons(c.tree.items);

export function TreeViewDemo({ icons = true }: { icons?: boolean }) {
  return (
    <div className="w-full max-w-80 rounded-lg border border-line bg-bg p-2">
      {icons ? (
        <TreeView aria-label={c.tree.label} items={files} defaultExpanded={c.tree.defaultExpanded} defaultValue={c.tree.defaultValue} />
      ) : (
        <TreeView aria-label={c.sections.label} items={c.sections.items} defaultExpanded={["start"]} defaultValue="install" />
      )}
    </div>
  );
}

const DOCK_ICONS = [HomeStrokeIcon, ChatCircleStrokeIcon, CalendarStrokeIcon, ImageStrokeIcon, GearStrokeIcon];
export function DockDemo({ magnify }: { magnify?: number }) {
  const [open, setOpen] = useState<string>(c.dock.items[0]);
  return (
    <div className="flex min-h-28 max-w-full items-end">
      <Dock aria-label={c.dock.label} magnify={magnify}>
        {c.dock.items.map((label, i) => {
          const Icon = DOCK_ICONS[i];
          return (
            <DockItem key={label} label={label} active={open === label} badge={i === 1 ? c.dock.badge : undefined} onClick={() => setOpen(label)}>
              <Icon aria-hidden="true" />
            </DockItem>
          );
        })}
        <DockSeparator className="max-sm:hidden" />
        <DockItem label={c.dock.trash} className="max-sm:hidden">
          <TrashStrokeIcon aria-hidden="true" />
        </DockItem>
      </Dock>
    </div>
  );
}

const TAB_ICONS = [
  [HomeStrokeIcon, HomeSolidIcon],
  [MagnifyingStrokeIcon, MagnifyingSolidIcon],
  [ShoppingBagStrokeIcon, ShoppingBagSolidIcon],
  [PersonStrokeIcon, PersonSolidIcon],
];
export function BottomTabBarDemo() {
  const [open, setOpen] = useState<string>(c.tabs.items[0]);
  return (
    <div className="flex h-96 w-full max-w-80 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left shadow-sm">
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-h4 text-fg">{open === c.tabs.items[0] ? c.tabs.title : open}</p>
        {open === c.tabs.items[0] && <p className="text-small text-fg-muted">{c.tabs.text}</p>}
        <span aria-hidden="true" className="h-24 rounded-lg bg-muted" />
        <span aria-hidden="true" className="h-12 rounded-lg bg-muted" />
      </div>
      <BottomTabBar aria-label={c.tabs.label}>
        {c.tabs.items.map((label, i) => {
          const [Icon, ActiveIcon] = TAB_ICONS[i];
          return (
            <BottomTabBarItem
              key={label}
              label={label}
              icon={<Icon />}
              activeIcon={<ActiveIcon />}
              active={open === label}
              badge={i === 2 ? c.tabs.badge : undefined}
              badgeLabel={c.tabs.badgeLabel}
              onClick={() => setOpen(label)}
            />
          );
        })}
      </BottomTabBar>
    </div>
  );
}

export function PageHeaderDemo({ simple = false }: { simple?: boolean }) {
  const h = c.header;
  if (simple) {
    return (
      <PageHeader
        as="h3"
        nav={
          <PageHeaderBack asChild>
            <button type="button" className="cursor-pointer">
              {h.back}
            </button>
          </PageHeaderBack>
        }
        title={h.invoice}
        status={<Badge variant="success">{h.paid}</Badge>}
        description={h.invoiceText}
        actions={
          <Button variant="secondary">
            <DownloadStrokeIcon aria-hidden="true" />
            {h.download}
          </Button>
        }
      />
    );
  }
  return (
    <Tabs defaultValue={h.tabs[0]} className="w-full">
      <PageHeader
        as="h3"
        nav={
          <Breadcrumb aria-label={h.crumbs.join(", ")}>
            <BreadcrumbList>
              {h.crumbs.map((crumb, i) => [
                i > 0 && <BreadcrumbSeparator key={`${crumb}-line`} />,
                <BreadcrumbItem key={crumb}>
                  <BreadcrumbLink asChild>
                    <button type="button" className="cursor-pointer">
                      {crumb}
                    </button>
                  </BreadcrumbLink>
                </BreadcrumbItem>,
              ])}
            </BreadcrumbList>
          </Breadcrumb>
        }
        title={h.title}
        status={<Badge variant="success">{h.status}</Badge>}
        description={h.description}
        meta={
          <>
            <PageHeaderMeta>
              <CalendarStrokeIcon aria-hidden="true" />
              {h.due}
            </PageHeaderMeta>
            <PageHeaderMeta>
              <UsersStrokeIcon aria-hidden="true" />
              {h.people}
            </PageHeaderMeta>
          </>
        }
        actions={
          <>
            <Button variant="secondary">
              <ShareStrokeIcon aria-hidden="true" />
              {h.share}
            </Button>
            <Button>
              <PlusStrokeIcon aria-hidden="true" />
              {h.create}
            </Button>
          </>
        }
      >
        <TabsList className="border-b-0">
          {h.tabs.map((tab) => (
            // The demo has no panels, so the tabs point at nothing.
            <TabsTrigger key={tab} value={tab} aria-controls={undefined}>
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>
      </PageHeader>
    </Tabs>
  );
}

const DIAL_ICONS = [NoteTextStrokeIcon, CameraStrokeIcon, MicrophoneStrokeIcon];
export function SpeedDialDemo({ side = "top" }: { side?: "top" | "left" }) {
  const [last, setLast] = useState("");
  return (
    <div className={cn("flex w-full max-w-80 flex-col items-end gap-4", side === "top" ? "min-h-60 justify-end" : "")}>
      <SpeedDial
        aria-label={c.speedDial.label}
        side={side}
        actions={c.speedDial.actions.map((label, i) => {
          const Icon = DIAL_ICONS[i];
          return { label, icon: <Icon />, onSelect: () => setLast(label) };
        })}
      />
      <div className="min-h-5 self-center">
        <Status>{last && fill(c.speedDial.last, { name: last })}</Status>
      </div>
    </div>
  );
}

export function ActionBarDemo() {
  const a = c.actionBar;
  const [items, setItems] = useState<readonly (typeof a.items)[number][]>(a.items);
  const [picked, setPicked] = useState<string[]>([a.items[0].id, a.items[1].id]);
  return (
    <div className="relative w-full max-w-120 pb-20 text-left">
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8">
          <Status>{a.empty}</Status>
          <Button variant="secondary" size="sm" onClick={() => setItems(a.items)}>
            {c.again}
          </Button>
        </div>
      ) : (
        <ul aria-label={a.list} className="divide-y divide-line rounded-lg border border-line bg-bg">
          {items.map((item) => (
            <li key={item.id} className={cn("flex items-center gap-3 px-4 py-3 text-small text-fg", picked.includes(item.id) && "bg-primary-subtle")}>
              <Checkbox
                aria-label={fill(a.select, { title: item.title })}
                checked={picked.includes(item.id)}
                onCheckedChange={(on) => setPicked(on ? [...picked, item.id] : picked.filter((id) => id !== item.id))}
              />
              <span className="flex-1 font-medium">{item.title}</span>
              <span className="text-fg-muted tabular-nums">{item.detail}</span>
            </li>
          ))}
        </ul>
      )}
      <ActionBar position="absolute" count={picked.length} onClear={() => setPicked([])}>
        <Button variant="ghost" size="sm" className="max-sm:px-2">
          <DownloadStrokeIcon aria-hidden="true" />
          <span className="max-sm:sr-only">{a.download}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="max-sm:px-2"
          onClick={() => {
            setItems(items.filter((item) => !picked.includes(item.id)));
            setPicked([]);
          }}
        >
          <ArchiveStrokeIcon aria-hidden="true" />
          <span className="max-sm:sr-only">{a.archive}</span>
        </Button>
      </ActionBar>
    </div>
  );
}

export function FloatingToolbarDemo() {
  const t = c.toolbar;
  const [text, setText] = useState("");
  const [on, setOn] = useState<string[]>([]);
  const toggle = (name: string) => setOn(on.includes(name) ? on.filter((one) => one !== name) : [...on, name]);
  return (
    <div className="flex w-full max-w-140 flex-col gap-4 text-left">
      <FloatingToolbar
        onSelectionChange={setText}
        toolbar={
          <>
            <FloatingToolbarButton aria-label={t.bold} pressed={on.includes("bold")} onClick={() => toggle("bold")}>
              <TextBoldStrokeIcon aria-hidden="true" />
            </FloatingToolbarButton>
            <FloatingToolbarButton aria-label={t.italic} pressed={on.includes("italic")} onClick={() => toggle("italic")}>
              <TextItalicStrokeIcon aria-hidden="true" />
            </FloatingToolbarButton>
            <FloatingToolbarButton aria-label={t.link}>
              <LinkStrokeIcon aria-hidden="true" />
            </FloatingToolbarButton>
            <FloatingToolbarSeparator />
            <FloatingToolbarButton>
              <ChatCircleStrokeIcon aria-hidden="true" />
              {t.comment}
            </FloatingToolbarButton>
          </>
        }
      >
        <p
          role="textbox"
          aria-label={c.progress.title}
          aria-readonly="true"
          aria-multiline="true"
          tabIndex={0}
          className={cn("rounded-lg border border-line bg-bg p-5 text-body text-fg", on.includes("bold") && "font-medium", on.includes("italic") && "italic")}
        >
          {t.text}
        </p>
      </FloatingToolbar>
      <p className="truncate text-small text-fg-muted">{text ? fill(t.selected, { text }) : t.none}</p>
    </div>
  );
}

const pictures = agentDemo.images.items.map((image, i) => ({ src: image.src, alt: image.alt, caption: c.lightbox.captions[i] }));
export function LightboxDemo() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid w-full max-w-120 grid-cols-2 gap-3 sm:grid-cols-4">
        {pictures.map((picture, i) => (
          <button
            key={picture.alt}
            type="button"
            aria-label={fill(c.lightbox.open, { alt: picture.alt })}
            onClick={() => setOpen(i)}
            className="aspect-square cursor-zoom-in overflow-hidden rounded-lg border border-line"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself */}
            <img src={picture.src} alt="" className="size-full object-cover transition-transform duration-(--duration-slow) hover:scale-105" />
          </button>
        ))}
      </div>
      <Lightbox images={pictures} index={open} onIndexChange={setOpen} />
    </>
  );
}

const TOUR = ["#tour-search", "#tour-create", "#tour-members"];
export function CoachmarkDemo() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const t = c.coachmark;
  return (
    <div className="flex w-full max-w-140 flex-col items-center gap-4">
      <div className="flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-body font-medium text-fg">{t.title}</p>
          <span className="flex gap-2">
            <Button id="tour-search" variant="secondary" size="sm" aria-label={t.search}>
              <MagnifyingStrokeIcon aria-hidden="true" />
            </Button>
            <Button id="tour-create" size="sm">
              {t.create}
            </Button>
          </span>
        </div>
        <span aria-hidden="true" className="h-16 rounded-md bg-muted" />
        <Button id="tour-members" variant="secondary" size="sm" className="self-start">
          <UsersStrokeIcon aria-hidden="true" />
          {t.members}
        </Button>
      </div>
      <Button
        variant="secondary"
        onClick={() => {
          setDone(false);
          setOpen(true);
        }}
      >
        {t.start}
      </Button>
      <Status>{done && t.done}</Status>
      <Coachmark
        open={open}
        onOpenChange={setOpen}
        onComplete={() => setDone(true)}
        steps={t.steps.map((step, i) => ({ ...step, target: TOUR[i] }))}
      />
    </div>
  );
}

export function NotificationCenterDemo({ list = false, empty = false }: { list?: boolean; empty?: boolean }) {
  const n = c.notifications;
  const [unread, setUnread] = useState<string[]>(n.items.filter((item) => item.unread).map((item) => item.id));
  const [invite, setInvite] = useState(true);
  const answer = (id: string) => {
    setInvite(false);
    setUnread(unread.filter((one) => one !== id));
  };
  const items: NotificationEntry[] = n.items.map((item) => ({
    id: item.id,
    title: item.title,
    description: "description" in item ? item.description : undefined,
    time: item.time,
    unread: unread.includes(item.id),
    media: (
      <Avatar>
        <AvatarFallback>{item.initials}</AvatarFallback>
      </Avatar>
    ),
    actions:
      "invite" in item && invite ? (
        <>
          <Button size="sm" onClick={() => answer(item.id)}>
            {n.accept}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => answer(item.id)}>
            {n.decline}
          </Button>
        </>
      ) : undefined,
  }));
  const props = {
    items: empty ? [] : items,
    onSelect: (id: string) => setUnread(unread.filter((one) => one !== id)),
    onMarkAllRead: () => setUnread([]),
    footer: empty ? undefined : (
      <Button variant="ghost" size="sm">
        {n.seeAll}
      </Button>
    ),
  };
  if (list || empty) {
    return (
      <div className="w-full max-w-96 overflow-hidden rounded-lg border border-line bg-bg">
        <NotificationList {...props} />
      </div>
    );
  }
  return (
    <div className="flex h-14 w-full max-w-120 items-center justify-end gap-2 rounded-lg border border-line bg-bg px-3">
      <NotificationCenter {...props} />
      <Avatar aria-hidden="true">
        <AvatarFallback>AP</AvatarFallback>
      </Avatar>
    </div>
  );
}

// It uses the Motion library: every docs page knows all demos, so only its own page loads it.
export const MorphingDialogDemo = dynamic(() => import("./live-morphing").then((m) => m.MorphingDialogDemo), {
  loading: () => <span className="h-60 w-64" />,
});

export function ImageCropperDemo({ cover = false }: { cover?: boolean }) {
  const [area, setArea] = useState<CropArea>();
  const [result, setResult] = useState("");
  useEffect(() => () => URL.revokeObjectURL(result), [result]);
  const picture = agentDemo.images.items[cover ? 2 : 0];
  return (
    <div className="flex w-full max-w-120 flex-col items-center gap-4">
      <ImageCropper src={picture.src} aspect={cover ? 16 / 9 : 1} round={!cover} onCropChange={setArea} />
      <div className="flex min-h-16 items-center gap-4">
        <Button onClick={() => area && void cropImage(picture.src, area, 320).then((blob) => setResult(URL.createObjectURL(blob)))}>
          {c.cropper.save}
        </Button>
        {result && (
          // eslint-disable-next-line @next/next/no-img-element -- a picture made in the browser
          <img src={result} alt={c.cropper.cropped} className={cn("h-16 animate-spring-in", cover ? "rounded-md" : "rounded-full")} />
        )}
      </div>
    </div>
  );
}

export function FilterBuilderDemo({ simple = false }: { simple?: boolean }) {
  const start: FilterGroup = simple ? { id: "root", match: "all", rules: [] } : c.filters.value;
  const [value, setValue] = useState(start);
  return <FilterBuilder className="max-w-170" fields={c.filters.fields} value={value} onValueChange={setValue} maxDepth={simple ? 1 : 2} />;
}

/** The real theme of this site, kept under the same key as the button in the header. */
export function ThemeToggleDemo({ variant = "button", showLabels }: { variant?: "button" | "segmented"; showLabels?: boolean }) {
  const [theme, setTheme] = useTheme(THEME_KEY);
  return <ThemeToggle variant={variant} showLabels={showLabels} value={theme} onValueChange={setTheme} />;
}

/** Shows one theme without touching the site. */
export function ThemeToggleStill({ value }: { value: Theme }) {
  const [theme, setTheme] = useState(value);
  return <ThemeToggle variant="segmented" value={theme} onValueChange={setTheme} />;
}

export function HoldToConfirmDemo({ tone = "danger" }: { tone?: "danger" | "primary" }) {
  const [done, setDone] = useState(false);
  const danger = tone === "danger";
  return (
    <div className="flex flex-col items-center gap-3">
      <HoldToConfirm tone={tone} icon={danger ? <TrashStrokeIcon aria-hidden="true" /> : undefined} onConfirm={() => setDone(true)}>
        {danger ? c.hold.delete : c.hold.publish}
      </HoldToConfirm>
      {danger && <p className="text-small text-fg-muted">{done ? c.hold.deleted : c.hold.kept}</p>}
    </div>
  );
}

export function SwipeToConfirmDemo({ disabled = false }: { disabled?: boolean }) {
  const [round, setRound] = useState(0);
  const [paid, setPaid] = useState(false);
  if (disabled) return <SwipeToConfirm label={c.swipe.disabled} disabled onConfirm={() => undefined} />;
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SwipeToConfirm
        key={round}
        label={c.swipe.label}
        onConfirm={() => new Promise<void>((resolve) => setTimeout(resolve, 1200)).then(() => setPaid(true))}
      />
      <Button
        variant="ghost"
        size="sm"
        className={cn(!paid && "invisible")}
        onClick={() => {
          setRound(round + 1);
          setPaid(false);
        }}
      >
        {c.again}
      </Button>
    </div>
  );
}

export function SwipeRowDemo() {
  const r = c.row;
  const [items, setItems] = useState(r.items.map((item) => ({ ...item, unread: item.unread as boolean })));
  const remove = (id: string) => setItems((now) => now.filter((item) => item.id !== id));
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3">
        <Status>{r.empty}</Status>
        <Button variant="secondary" size="sm" onClick={() => setItems(r.items.map((item) => ({ ...item, unread: item.unread as boolean })))}>
          {c.again}
        </Button>
      </div>
    );
  }
  return (
    <ul aria-label={r.label} className="w-full max-w-100 divide-y divide-line overflow-hidden rounded-lg border border-line bg-bg">
      {items.map((item) => (
        <li key={item.id}>
          <SwipeRow
            leading={[
              {
                label: item.unread ? r.read : r.unread,
                icon: item.unread ? <EnvelopeOpenStrokeIcon /> : <EnvelopeStrokeIcon />,
                tone: "primary",
                onSelect: () => setItems((now) => now.map((one) => (one.id === item.id ? { ...one, unread: !one.unread } : one))),
              },
            ]}
            trailing={[
              { label: r.archive, icon: <ArchiveStrokeIcon />, onSelect: () => remove(item.id) },
              { label: r.delete, icon: <TrashStrokeIcon />, tone: "danger", onSelect: () => remove(item.id) },
            ]}
          >
            <div className="flex items-center gap-3 px-4 py-3">
              <span className={cn("size-2 shrink-0 rounded-full", item.unread && "bg-primary")} />
              <span className="min-w-0">
                <span className={cn("block truncate text-small text-fg", item.unread && "font-medium")}>{item.from}</span>
                <span className="block truncate text-caption text-fg-muted">{item.text}</span>
              </span>
            </div>
          </SwipeRow>
        </li>
      ))}
    </ul>
  );
}

const gigabytes = (n: number) => fill(c.usage.unit, { n });
export function UsageMeterDemo({ kind = "states" }: { kind?: "states" | "parts" }) {
  const u = c.usage;
  if (kind === "parts") return <UsageMeter className="max-w-100" label={u.storage} used={48} limit={100} format={gigabytes} parts={u.parts} />;
  return (
    <div className="flex w-full max-w-100 flex-col gap-8">
      <UsageMeter label={u.messages} used={1240} limit={5000} note={u.note} />
      <UsageMeter label={u.storage} used={88} limit={100} format={gigabytes} />
      <UsageMeter
        label={u.seats}
        used={5}
        limit={5}
        action={
          <Button size="sm" variant="secondary">
            {u.upgrade}
          </Button>
        }
      />
    </div>
  );
}

const MINUTE = 60_000;
/** A launch 12 days from now, or a code that runs out in a minute. The moment is set in the browser. */
export function CountdownDemo({ code = false }: { code?: boolean }) {
  const [to, setTo] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setTo(Date.now() + (code ? MINUTE : 12 * 24 * 60 * MINUTE + 7 * 60 * MINUTE)));
    return () => cancelAnimationFrame(frame);
  }, [code]);
  if (!code) return <Countdown to={to ?? 0} aria-label={c.countdown.launch} className={cn(to === null && "invisible")} />;
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-small text-fg-muted">
        {ended ? (
          c.countdown.ended
        ) : (
          <>
            {c.countdown.code} {to !== null && <Countdown to={to} variant="inline" units={["minutes", "seconds"]} onEnd={() => setEnded(true)} className="font-medium text-fg" />}
          </>
        )}
      </p>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setTo(Date.now() + MINUTE);
          setEnded(false);
        }}
      >
        <BellStrokeIcon aria-hidden="true" />
        {c.countdown.again}
      </Button>
    </div>
  );
}

export function ScrollProgressDemo() {
  const area = useRef<HTMLDivElement>(null);
  return (
    <div className="relative w-full max-w-120 overflow-hidden rounded-lg border border-line bg-bg text-left">
      <div ref={area} role="region" aria-label={c.progress.label} tabIndex={0} className="relative h-72 overflow-y-auto focus-visible:-outline-offset-2">
        <ScrollProgress target={area} />
        <div className="flex flex-col gap-4 p-6">
          <p className="text-h4 text-fg">{c.progress.title}</p>
          {c.progress.paragraphs.map((text) => (
            <p key={text} className="text-body text-fg-muted">
              {text}
            </p>
          ))}
        </div>
      </div>
      <ScrollToTop target={area} className="absolute right-4 bottom-4" />
    </div>
  );
}
