import { CalendarStrokeIcon, ChevronDownStrokeIcon, MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref } from "@/lib/docs-nav";
import { DemoSelect, WindowsToggle } from "./demo-controls";
import { ArrowLink, HomeSection } from "./section";

const t = copy.home.platforms;
const d = t.demo;

type KitId = (typeof t.kits)[number]["id"];

function Segmented({ items, className }: { items: string[]; className?: string }) {
  return (
    <ToggleGroup type="single" defaultValue={items[0]} aria-label={d.period} className={className}>
      {items.map((item) => (
        <ToggleGroupItem key={item} value={item}>
          {item}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** A control with its visible text as its label (Switch and Checkbox are buttons, so a wrapping label names them). */
function Labeled({ children, className }: { children: ReactNode; className?: string }) {
  return <label className={cn("flex cursor-pointer items-center gap-2 text-small text-fg", className)}>{children}</label>;
}

/**
 * Each kit's controls, built with Lite web components shaped like the platform (pills on Android, compact Mac
 * controls, Fluent underlines on Windows). They are live: every control works and has a name, but changes nothing
 * outside the demo.
 */
const DEMOS: Record<KitId, ReactNode> = {
  web: (
    <>
      <Button size="lg">{d.saveChanges}</Button>
      <Input size="lg" type="email" placeholder={d.email} aria-label={d.email} className="w-56" />
      <DemoSelect label={d.plan} options={d.plans} size="lg" className="w-56" />
      <Labeled>
        <Switch defaultChecked />
        {d.notifications}
      </Labeled>
      <Badge>{d.beta}</Badge>
      <Avatar>
        <AvatarFallback>AP</AvatarFallback>
      </Avatar>
    </>
  ),
  ios: (
    <>
      <Button className="rounded-lg">{d.continue}</Button>
      <Switch aria-label={d.airplane} className="h-8 w-13 [&>span]:size-7 [&>span]:data-[state=checked]:translate-x-5" />
      <Segmented items={[d.day, d.week]} className="w-64 rounded-lg [&>*]:flex-1" />
      <span className="inline-flex h-8 items-center rounded-lg bg-muted text-fg">
        <IconButton variant="ghost" size="sm" aria-label={d.decrease} className="mx-0.5 rounded-md">
          <MinusStrokeIcon />
        </IconButton>
        <span aria-hidden="true" className="h-4 w-px bg-line-strong" />
        <IconButton variant="ghost" size="sm" aria-label={d.increase} className="mx-0.5 rounded-md">
          <PlusStrokeIcon />
        </IconButton>
      </span>
      <span className="flex size-6 items-center justify-center rounded-full bg-danger-solid text-caption font-medium text-primary-fg">
        <span aria-hidden="true">3</span>
        <span className="sr-only">{d.unread}</span>
      </span>
      <Spinner label={d.loading} />
    </>
  ),
  macos: (
    <>
      <Button size="sm">{d.save}</Button>
      <DemoSelect label={d.automatic} options={d.appearance} size="sm" className="w-48" />
      <Switch size="sm" aria-label={d.wifi} />
      <Labeled>
        <Checkbox size="sm" />
        {d.hidden}
      </Labeled>
      <Segmented items={[d.day, d.week, d.month]} />
      <Slider defaultValue={[20]} thumbLabels={[d.volume]} className="w-60" />
    </>
  ),
  android: (
    <>
      <Button size="lg" className="rounded-full">
        {d.continue}
      </Button>
      <button
        type="button"
        aria-label={d.add}
        className="flex size-12 cursor-pointer items-center justify-center rounded-lg bg-primary-subtle text-link shadow-md transition-shadow hover:shadow-lg"
      >
        <PlusStrokeIcon aria-hidden="true" className="size-6" />
      </button>
      <Switch
        aria-label={d.darkTheme}
        className="h-8 w-13 border-2 border-fg-muted bg-transparent data-[state=checked]:border-primary [&>span]:size-5 [&>span]:bg-fg-muted data-[state=checked]:[&>span]:bg-primary-fg"
      />
      <button
        type="button"
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-line-strong px-4 text-small text-fg transition-colors hover:bg-surface"
      >
        <CalendarStrokeIcon aria-hidden="true" className="size-4.5 text-link" />
        {d.calendar}
      </button>
      <Labeled className="gap-4 text-body">
        <Checkbox size="lg" />
        {d.updates}
      </Labeled>
    </>
  ),
  windows: (
    <>
      <Button size="sm" className="rounded-sm">
        {d.save}
      </Button>
      <span className="inline-flex h-8 items-stretch rounded-sm border border-line bg-bg text-small text-fg">
        <button type="button" className="cursor-pointer px-3 hover:bg-surface">
          {d.newNote}
        </button>
        <button type="button" aria-label={d.moreOptions} className="flex cursor-pointer items-center border-l border-line px-2 hover:bg-surface">
          <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5" />
        </button>
      </span>
      <WindowsToggle label={d.sync} on={d.on} off={d.off} />
      <Labeled>
        <Checkbox className="rounded-sm" />
        {d.startup}
      </Labeled>
      <span className="flex w-60 flex-col gap-1.5 text-small text-fg">
        <span aria-hidden="true">{d.language}</span>
        <DemoSelect
          label={d.language}
          options={d.languages}
          className="rounded-sm border-0 border-b-2 border-b-line-strong"
        />
      </span>
    </>
  ),
};

/** Figma `Section / Platforms`: the five kits, each with its count, a link to its page and a row of its controls. */
export function Platforms() {
  return (
    <HomeSection
      id="platforms"
      eyebrow={t.eyebrow}
      title={t.title}
      lead={t.lead}
      aside={
        <nav aria-label={t.tabsLabel} className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <ul className="flex w-max gap-1 rounded-lg bg-muted p-1">
            {t.kits.map((kit) => (
              <li key={kit.id}>
                <a
                  href={`#kit-${kit.id}`}
                  className="flex h-9 items-center rounded-md px-4 text-small text-fg-muted transition-colors hover:bg-bg hover:text-fg"
                >
                  {kit.tab}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      }
    >
      <div className="flex flex-col gap-5">
        {t.kits.map((kit) => (
          <article
            key={kit.id}
            id={`kit-${kit.id}`}
            aria-labelledby={`kit-${kit.id}-title`}
            className="grid scroll-mt-24 gap-6 rounded-xl border border-line bg-surface p-5 md:p-10 lg:grid-cols-[22rem_1fr] lg:items-center lg:gap-8 lg:p-4 lg:pl-10"
          >
            <div className="flex flex-col gap-3 lg:py-6">
              <Badge variant="outline" className="self-start font-normal">
                {kit.count}
              </Badge>
              <h3 id={`kit-${kit.id}-title`} className="text-h2 text-fg">
                {kit.title}
              </h3>
              <p className="text-body text-fg-muted">{kit.text}</p>
              <ArrowLink href={docHref(kit.page)}>{kit.link}</ArrowLink>
            </div>
            <div
              role="group"
              aria-labelledby={`kit-${kit.id}-title`}
              className="flex min-h-40 flex-wrap content-center items-center gap-x-5 gap-y-6 overflow-hidden rounded-xl border border-line bg-bg p-6 md:p-10"
            >
              {DEMOS[kit.id]}
            </div>
          </article>
        ))}
      </div>
    </HomeSection>
  );
}
