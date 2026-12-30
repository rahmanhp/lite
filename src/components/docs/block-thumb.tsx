import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A small drawing of a block for its tile: gray bars where text goes, `primary` where its main action is. It says what
 * kind of screen it is, not what it looks like, so blocks of one kind share a drawing.
 */
const Bar = ({ className }: { className?: string }) => <span className={cn("block h-1.5 rounded-full bg-line", className)} />;
const Title = ({ className }: { className?: string }) => <Bar className={cn("w-14 bg-fg/70", className)} />;
const Field = () => <span className="block h-3 rounded-sm bg-muted" />;
const Main = ({ className }: { className?: string }) => <span className={cn("block h-3.5 rounded-sm bg-primary", className)} />;
const Dot = ({ className }: { className?: string }) => <span className={cn("block size-4 shrink-0 rounded-full bg-line", className)} />;
const Frame = ({ className, children }: { className?: string; children: ReactNode }) => (
  <span className={cn("flex w-40 flex-col gap-2 rounded-md border border-line bg-bg p-2.5", className)}>{children}</span>
);
const Bars = ({ heights }: { heights: number[] }) => (
  <span className="flex h-11 items-end gap-1.5">
    {heights.map((height, i) => (
      <span key={i} className={cn("flex-1 rounded-t-sm", i === heights.length - 2 ? "bg-primary" : "bg-line")} style={{ height: `${height}%` }} />
    ))}
  </span>
);
const Line = ({ end = false }: { end?: boolean }) => (
  <span className="flex items-center gap-2">
    <Dot />
    <Bar className="flex-1" />
    {end && <span className="h-3 w-6 rounded-sm bg-muted" />}
  </span>
);

const form = (fields: number) => (
  <Frame className="w-28">
    <Title />
    {Array.from({ length: fields }, (_, i) => (
      <Field key={i} />
    ))}
    <Main />
  </Frame>
);
const code = (
  <Frame>
    <Title />
    <span className="flex gap-1">
      {["4", "8", "2", "", "", ""].map((digit, i) => (
        <span key={i} className={cn("flex h-6 flex-1 items-center justify-center rounded-sm border text-caption text-fg", i === 3 ? "border-link" : "border-line")}>
          {digit}
        </span>
      ))}
    </span>
  </Frame>
);

const KINDS: Record<string, ReactNode> = {
  form: form(2),
  steps: (
    <Frame>
      <span className="flex gap-1.5">
        <Bar className="flex-1 bg-primary" />
        <Bar className="flex-1 bg-primary" />
        <Bar className="flex-1" />
      </span>
      <Title />
      <Bar className="w-24" />
      <span className="flex justify-end">
        <Main className="w-10" />
      </span>
    </Frame>
  ),
  chart: (
    <Frame>
      <Title />
      <Bars heights={[35, 55, 45, 70, 60, 95, 75]} />
    </Frame>
  ),
  dashboard: (
    <Frame className="flex-row p-0">
      <span className="flex w-9 flex-col gap-1.5 border-r border-line p-2">
        <Bar className="bg-primary" />
        <Bar />
        <Bar />
      </span>
      <span className="flex flex-1 flex-col gap-2 py-2.5 pr-2.5">
        <span className="flex gap-1.5">
          <span className="h-5 flex-1 rounded-sm bg-muted" />
          <span className="h-5 flex-1 rounded-sm bg-muted" />
          <span className="h-5 flex-1 rounded-sm bg-muted" />
        </span>
        <Bars heights={[40, 60, 50, 90, 70]} />
      </span>
    </Frame>
  ),
  list: (
    <Frame>
      <Title />
      <Line end />
      <Line end />
      <Line end />
    </Frame>
  ),
  settings: (
    <Frame>
      <Title />
      {[true, false, true].map((on, i) => (
        <span key={i} className="flex items-center gap-2">
          <Bar className="w-20" />
          <span className={cn("ml-auto flex h-3 w-5 items-center rounded-full p-0.5", on ? "justify-end bg-primary" : "bg-line")}>
            <span className="size-2 rounded-full bg-bg" />
          </span>
        </span>
      ))}
    </Frame>
  ),
  state: (
    <Frame className="items-center py-4">
      <Dot className="size-6" />
      <Title />
      <Bar className="w-24" />
      <Main className="w-12" />
    </Frame>
  ),
  chat: (
    <Frame>
      <span className="ml-auto h-4 w-16 rounded-md bg-primary" />
      <Bar className="w-28" />
      <Bar className="w-20" />
      <span className="mt-1 flex h-5 items-center justify-end rounded-md border border-line px-1">
        <Dot className="size-3 bg-primary" />
      </span>
    </Frame>
  ),
  agent: (
    <Frame>
      <Title />
      <span className="flex items-center gap-2">
        <Dot className="size-3 bg-success" />
        <Bar className="w-24" />
      </span>
      <span className="flex items-center gap-2">
        <Dot className="size-3 bg-success" />
        <Bar className="w-16" />
      </span>
      <span className="flex items-center gap-2">
        <Dot className="size-3 border-2 border-link bg-bg" />
        <Bar className="w-20" />
      </span>
    </Frame>
  ),
  cards: (
    <Frame>
      <Title />
      <span className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("flex flex-1 flex-col gap-1.5 rounded-sm border p-1.5", i === 1 ? "border-link" : "border-line")}>
            <Bar />
            <Bar className="w-1/2" />
            <span className={cn("mt-1 h-2.5 rounded-sm", i === 1 ? "bg-primary" : "bg-muted")} />
          </span>
        ))}
      </span>
    </Frame>
  ),
  shop: (
    <Frame>
      <span className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex flex-1 flex-col gap-1.5">
            <span className="h-9 rounded-sm bg-muted" />
            <Bar />
            <Bar className="w-1/2 bg-fg/70" />
          </span>
        ))}
      </span>
      <Main />
    </Frame>
  ),
  article: (
    <Frame>
      <span className="h-6 rounded-sm bg-muted" />
      <Title className="w-24" />
      <Bar />
      <Bar />
      <Bar className="w-20" />
    </Frame>
  ),
  hero: (
    <Frame className="items-center py-3">
      <Title className="w-28" />
      <Title className="w-20" />
      <Bar className="w-24" />
      <span className="flex gap-1.5">
        <Main className="w-10" />
        <span className="h-3.5 w-10 rounded-sm bg-muted" />
      </span>
    </Frame>
  ),
  split: (
    <Frame className="flex-row p-0">
      <span className="flex w-16 flex-col gap-2 border-r border-line p-2">
        <Bar />
        <span className="-mx-1 rounded-sm bg-primary-subtle p-1">
          <Bar className="bg-primary" />
        </span>
        <Bar />
        <Bar />
      </span>
      <span className="flex flex-1 flex-col gap-2 py-2.5 pr-2.5">
        <Title className="w-10" />
        <Bar />
        <Bar />
        <Bar className="w-10" />
      </span>
    </Frame>
  ),
};

/** The drawing of every block in a category, unless `BLOCKS` has one of its own. */
const CATEGORIES: Record<string, keyof typeof KINDS> = {
  authentication: "form",
  onboarding: "steps",
  dashboard: "dashboard",
  analytics: "chart",
  "data-and-settings": "list",
  settings: "settings",
  "screen-states": "state",
  "ai-chat": "chat",
  "ai-agents": "agent",
  collaboration: "list",
  billing: "cards",
  shop: "shop",
  content: "article",
  marketing: "hero",
  "app-patterns": "split",
  adaptive: "split",
};

const BLOCKS: Record<string, ReactNode> = {
  "sign-up": form(3),
  "reset-password": form(1),
  "two-step": code,
};

export function BlockThumb({ block, category }: { block: string; category: string }) {
  return BLOCKS[block] ?? KINDS[CATEGORIES[category]];
}
