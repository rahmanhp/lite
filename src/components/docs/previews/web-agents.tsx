import {
  ArrowClockwiseStrokeIcon,
  BookmarkStrokeIcon,
  CancelStrokeIcon,
  CheckStrokeIcon,
  FileTextStrokeIcon,
  MicrophoneStrokeIcon,
  RobotStrokeIcon,
  TerminalWindowStrokeIcon,
  WarningCircleStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { StatusMark, type WorkStatus } from "@/components/ui/status-mark";
import { agentDemo } from "@/content/agent-demo";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { Tiny } from "./parts";

const c = catalog.web.agents;
const card = "flex w-full max-w-40 flex-col rounded-md border border-line bg-bg";
const WAVE = [20, 45, 80, 55, 30, 65, 100, 70, 40, 85, 60, 35, 50, 25];
const [dawn, noon] = agentDemo.images.items;

/** A state mark at tile size, without its loop. */
const Mark = ({ status, className }: { status: WorkStatus; className?: string }) => (
  <StatusMark status={status} className={cn("size-3 [&_svg]:animate-none [&_svg]:size-2", status === "running" && "[&_svg]:size-3", className)} />
);

const code = (text: string, tone?: string) => (
  <span key={text} className={cn("block truncate px-2 font-mono text-caption-xs text-fg", tone)}>
    {text}
  </span>
);

const node = (text: string, status: WorkStatus) => (
  <span className="flex h-5 items-center gap-1 rounded-sm border border-line bg-bg px-1.5">
    <Mark status={status} />
    <Tiny>{text}</Tiny>
  </span>
);

/** Tiles of the AI agent and media components, drawn at tile size like the rest of `Components / Web`. */
export const WEB_AGENT_PREVIEWS: Record<string, ReactNode> = {
  "web/plan": (
    <span className={cn(card, "gap-1.5 p-2")}>
      {c.plan.map((step, i) => (
        <span key={step} className="flex items-center gap-1.5">
          <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-line text-caption-xs text-fg-muted">{i + 1}</span>
          <Tiny>{step}</Tiny>
        </span>
      ))}
      <span className="self-end rounded-sm bg-primary px-2 py-0.5 text-caption-xs text-primary-fg">{c.start}</span>
    </span>
  ),
  "web/task-list": (
    <span className={cn(card, "overflow-hidden")}>
      <span className="flex justify-between px-2 py-1">
        <Tiny className="font-medium">{c.tasksDone}</Tiny>
      </span>
      <span className="h-0.5 bg-line">
        <span className="block h-full w-1/3 bg-primary" />
      </span>
      <span className="flex flex-col gap-1 p-2">
        {c.tasks.map((task, i) => (
          <span key={task} className="flex items-center gap-1.5">
            <Mark status={(["done", "running", "pending"] as const)[i]} />
            <Tiny className={cn(i === 0 && "text-fg-muted line-through")}>{task}</Tiny>
          </span>
        ))}
      </span>
    </span>
  ),
  "web/checkpoint": (
    <span className="flex w-full max-w-44 items-center gap-2">
      <span className="h-px flex-1 bg-line-strong" />
      <BookmarkStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
      <span className="text-caption-xs text-fg">{c.checkpoint}</span>
      <span className="h-px flex-1 bg-line-strong" />
    </span>
  ),
  "web/queue": (
    <span className={cn(card, "gap-0.5 p-1")}>
      {c.queue.map((text, i) => (
        <span key={text} className={cn("flex h-6 items-center gap-1.5 rounded-sm px-1.5", i === 0 && "translate-x-1 -translate-y-0.5 bg-bg shadow-md")}>
          <span className="grid grid-cols-2 gap-0.5">
            {Array.from({ length: 6 }, (_, k) => (
              <span key={k} className="size-0.5 rounded-full bg-fg-muted" />
            ))}
          </span>
          <Tiny className="flex-1">{text}</Tiny>
          <CancelStrokeIcon aria-hidden="true" className="size-2 text-fg-muted" />
        </span>
      ))}
    </span>
  ),
  "web/agent-card": (
    <span className={cn(card, "gap-1.5 p-2")}>
      <span className="flex items-center gap-1.5">
        <span className="flex size-5 items-center justify-center rounded-sm bg-muted text-fg">
          <RobotStrokeIcon aria-hidden="true" className="size-3" />
        </span>
        <Tiny className="flex-1 font-medium">{c.agent.name}</Tiny>
        <span className="flex items-center gap-1 rounded-full bg-primary-subtle px-1.5 py-0.5 text-caption-xs text-link">
          <span className="size-1 rounded-full bg-current" />
          {c.agent.status}
        </span>
      </span>
      <Tiny className="text-fg-muted">{c.agent.activity}</Tiny>
    </span>
  ),
  "web/subagent-tree": (
    <span className="flex w-32 flex-col items-start">
      {node(c.tree[0], "running")}
      {c.tree.slice(1).map((name, i) => (
        <span key={name} className="ml-3 flex">
          <span className={cn("mt-px w-2.5 border-l border-line-strong", i === 1 && "h-4")}>
            <span className="block h-4 w-full rounded-bl-sm border-b border-line-strong" />
          </span>
          <span className="pt-1.5">{node(name, i === 0 ? "running" : "pending")}</span>
        </span>
      ))}
    </span>
  ),
  "web/run-timeline": (
    <span className={cn(card, "gap-1.5 p-2")}>
      {c.spans.map((name, i) => (
        <span key={name} className="flex items-center gap-2">
          <Tiny className="w-8 shrink-0">{name}</Tiny>
          <span className="flex h-2.5 flex-1 rounded-sm bg-muted">
            <span className={cn("rounded-sm", ["w-1/4 bg-primary", "ml-[25%] w-2/5 bg-info", "ml-[65%] w-[35%] bg-primary"][i])} />
          </span>
        </span>
      ))}
    </span>
  ),
  "web/artifact-panel": (
    <span className={cn(card, "overflow-hidden")}>
      <span className="flex items-center gap-1.5 border-b border-line p-1.5">
        <FileTextStrokeIcon aria-hidden="true" className="size-3 text-link" />
        <Tiny className="flex-1 font-medium">{c.artifact.title}</Tiny>
        <span className="flex rounded-sm bg-muted p-0.5">
          {c.artifact.views.map((view, i) => (
            <span key={view} className={cn("rounded-sm px-1 text-caption-xs text-fg-muted", i === 0 && "bg-bg text-fg")}>
              {view}
            </span>
          ))}
        </span>
      </span>
      <span className="flex h-14 flex-col items-center justify-center gap-1.5">
        <span className="h-1.5 w-16 rounded-full bg-line-strong" />
        <span className="h-1 w-20 rounded-full bg-muted" />
        <span className="h-2.5 w-8 rounded-sm bg-primary" />
      </span>
    </span>
  ),
  "web/diff-viewer": (
    <span className={cn(card, "gap-px overflow-hidden py-1.5")}>
      {code(`− ${c.diff[0]}`, "bg-danger-subtle")}
      {code(`+ ${c.diff[1]}`, "bg-success-subtle")}
      {code(`  ${c.diff[2]}`)}
    </span>
  ),
  "web/terminal": (
    <span className={cn(card, "overflow-hidden bg-surface")}>
      <span className="flex h-5 items-center border-b border-line px-2 text-fg-muted">
        <TerminalWindowStrokeIcon aria-hidden="true" className="size-2.5" />
      </span>
      <span className="flex flex-col py-1.5">
        {code(`$ ${c.terminal.command}`)}
        {code(c.terminal.lines[0], "text-success")}
        {code(c.terminal.lines[1], "text-warning")}
      </span>
    </span>
  ),
  "web/stack-trace": (
    <span className={cn(card, "overflow-hidden")}>
      <span className="flex items-center gap-1.5 p-2">
        <WarningCircleStrokeIcon aria-hidden="true" className="size-3.5 shrink-0 text-danger" />
        <span className="min-w-0">
          <Tiny className="text-danger">{c.stack.name}</Tiny>
          <Tiny className="font-medium">{c.stack.message}</Tiny>
        </span>
      </span>
      <span className="flex flex-col border-t border-line py-1">{c.stack.frames.map((frame) => code(frame, "text-fg-muted"))}</span>
    </span>
  ),
  "web/test-results": (
    <span className={cn(card, "gap-1.5 p-2")}>
      <Tiny className="font-medium">{c.tests.summary}</Tiny>
      <span className="flex h-1 gap-px overflow-hidden rounded-full">
        <span className="flex-4 bg-success" />
        <span className="flex-1 bg-danger" />
      </span>
      {c.tests.rows.map((row, i) => (
        <span key={row} className="flex items-center gap-1.5">
          <Mark status={i === 0 ? "done" : "error"} />
          <Tiny>{row}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/web-preview": (
    <span className={cn(card, "overflow-hidden")}>
      <span className="flex items-center gap-1.5 border-b border-line p-1.5">
        <ArrowClockwiseStrokeIcon aria-hidden="true" className="size-2.5 text-fg-muted" />
        <span className="flex-1 rounded-full bg-muted px-2 text-caption-xs text-fg-muted">{c.web}</span>
      </span>
      <span className="flex justify-center bg-surface">
        <span className="flex h-14 w-14 flex-col gap-1 border-x border-line bg-bg p-1.5">
          <span className="h-1.5 w-2/3 rounded-full bg-line-strong" />
          <span className="h-1 w-full rounded-full bg-muted" />
          <span className="h-3 w-full rounded-sm bg-muted" />
          <span className="h-3 w-full rounded-sm bg-muted" />
        </span>
      </span>
    </span>
  ),
  "web/voice-input": (
    <span className="flex h-9 items-center gap-2 rounded-full bg-muted pr-1.5 pl-3">
      <MicrophoneStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
      <span className="flex h-4 items-center gap-0.5">
        {WAVE.map((height, i) => (
          <span key={i} className="w-0.5 rounded-full bg-link" style={{ height: `${height}%` }} />
        ))}
      </span>
      <span className="text-caption-xs text-fg-muted tabular-nums">{c.time}</span>
      <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-fg">
        <CheckStrokeIcon aria-hidden="true" className="size-3" />
      </span>
    </span>
  ),
  "web/voice-orb": (
    <span className="relative flex size-16">
      <span className="absolute -inset-2.5 rounded-full bg-primary/15" />
      <span className="relative size-full rounded-full bg-[radial-gradient(circle_at_35%_22%,rgb(255_255_255/0.6),transparent_45%),radial-gradient(circle_at_75%_75%,var(--liteds-cyan-300),transparent_60%),linear-gradient(135deg,var(--liteds-blue-600),var(--liteds-blue-300))]" />
    </span>
  ),
  "web/transcript": (
    <span className={cn(card, "gap-1.5 p-2")}>
      {c.transcript.map(([letter, text], i) => (
        <span key={letter} className="flex items-center gap-1.5">
          <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full text-caption-xs font-medium", i === 0 ? "bg-primary-subtle text-link" : "bg-success-subtle text-success")}>
            {letter}
          </span>
          <Tiny className={cn(i === 1 && "text-fg-muted")}>{text}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/image-generation": (
    <span className="flex gap-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG inside the page */}
      <img src={dawn.src} alt="" className="size-18 rounded-md" />
      <span className="relative size-18 overflow-hidden rounded-md bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG inside the page */}
        <img src={noon.src} alt="" className="size-full scale-110 blur-[0.375rem]" />
        <span className="absolute bottom-1 left-1 rounded-full bg-bg px-1.5 text-caption-xs text-fg">{c.creating}</span>
      </span>
    </span>
  ),
  "web/workflow-canvas": (
    <span className="flex items-center">
      {node(c.workflow[0], "done")}
      <span className="h-px w-3 bg-success" />
      {node(c.workflow[1], "running")}
      <span className="h-8 w-3 rounded-l-sm border-y border-l border-line-strong" />
      <span className="flex flex-col gap-3">
        {node(c.workflow[2], "pending")}
        {node(c.workflow[3], "pending")}
      </span>
    </span>
  ),
};
