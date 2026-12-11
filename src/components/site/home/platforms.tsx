import { CalendarIcon, ChevronDownIcon, CaretUpDownIcon, MinusIcon, PlusIcon } from "lite-icons-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref } from "@/lib/docs-nav";
import { ArrowLink, HomeSection } from "./section";

const t = copy.home.platforms;
const d = t.demo;

type KitId = (typeof t.kits)[number]["id"];

function Segmented({ items, className }: { items: string[]; className?: string }) {
  return (
    <ToggleGroup type="single" defaultValue={items[0]} className={className}>
      {items.map((item) => (
        <ToggleGroupItem key={item} value={item} tabIndex={-1}>
          {item}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Picker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-9 items-center justify-between gap-3 rounded-md border border-line bg-bg px-3 text-small text-fg", className)}>
      {children}
    </span>
  );
}

/**
 * Each kit's controls, drawn with Lite web components shaped like the platform (pills on Android, compact Mac
 * controls, Fluent underlines on Windows). They are pictures: inert and hidden from screen readers.
 */
const DEMOS: Record<KitId, ReactNode> = {
  web: (
    <>
      <Button size="lg">{d.saveChanges}</Button>
      <Input size="lg" placeholder={d.email} className="w-56" />
      <Picker className="h-11 w-56">
        {d.plan}
        <ChevronDownIcon className="size-4 text-fg-muted" />
      </Picker>
      <span className="flex items-center gap-2 text-small text-fg">
        <Switch defaultChecked />
        {d.notifications}
      </span>
      <Badge>{d.beta}</Badge>
      <Avatar>
        <AvatarFallback>AP</AvatarFallback>
      </Avatar>
    </>
  ),
  ios: (
    <>
      <Button className="rounded-lg">{d.continue}</Button>
      <Switch defaultChecked={false} className="h-8 w-13 [&>span]:size-7 [&>span]:data-[state=checked]:translate-x-5" />
      <Segmented items={[d.day, d.week]} className="w-64 rounded-lg [&>*]:flex-1" />
      <span className="inline-flex h-8 items-center rounded-lg bg-muted px-1 text-fg">
        <MinusIcon className="mx-2 size-4" />
        <span className="h-4 w-px bg-line-strong" />
        <PlusIcon className="mx-2 size-4" />
      </span>
      <span className="flex size-6 items-center justify-center rounded-full bg-danger-solid text-caption font-medium text-primary-fg">3</span>
      <Spinner />
    </>
  ),
  macos: (
    <>
      <Button size="sm">{d.save}</Button>
      <Picker className="h-8 w-48">
        {d.automatic}
        <CaretUpDownIcon className="size-3.5 text-fg-muted" />
      </Picker>
      <Switch size="sm" />
      <span className="flex items-center gap-2 text-small text-fg">
        <Checkbox size="sm" />
        {d.hidden}
      </span>
      <Segmented items={[d.day, d.week, d.month]} />
      <Slider defaultValue={[20]} thumbLabels={[d.volume]} className="w-60" />
    </>
  ),
  android: (
    <>
      <Button size="lg" className="rounded-full">
        {d.continue}
      </Button>
      <span className="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link shadow-md">
        <PlusIcon className="size-6" />
      </span>
      <Switch className="h-8 w-13 border-2 border-fg-muted bg-transparent [&>span]:size-5 [&>span]:bg-fg-muted" />
      <span className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong px-4 text-small text-fg">
        <CalendarIcon className="size-4.5 text-link" />
        {d.calendar}
      </span>
      <span className="flex items-center gap-4 text-body text-fg">
        <Checkbox size="lg" />
        {d.updates}
      </span>
    </>
  ),
  windows: (
    <>
      <Button size="sm" className="rounded-sm">
        {d.save}
      </Button>
      <span className="inline-flex h-8 items-center rounded-sm border border-line bg-bg text-small text-fg">
        <span className="px-3">{d.newNote}</span>
        <span className="flex h-full items-center border-l border-line px-2">
          <ChevronDownIcon className="size-3.5" />
        </span>
      </span>
      <span className="flex flex-col gap-1 text-small text-fg">
        {d.sync}
        <span className="flex items-center gap-2">
          <Switch />
          {d.off}
        </span>
      </span>
      <span className="flex items-center gap-2 text-small text-fg">
        <Checkbox className="rounded-sm" />
        {d.startup}
      </span>
      <span className="flex w-60 flex-col gap-1.5 text-small text-fg">
        {d.language}
        <Picker className="rounded-sm border-0 border-b-2 border-b-line-strong">
          {d.english}
          <ChevronDownIcon className="size-3.5 text-fg-muted" />
        </Picker>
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
              inert
              aria-hidden="true"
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
