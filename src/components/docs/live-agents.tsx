"use client";

import {
  EnvelopeStrokeIcon,
  FileTextStrokeIcon,
  GlobeSimpleStrokeIcon,
  MagnifyingStrokeIcon,
  PauseSolidIcon,
  PencilStrokeIcon,
  PlaySolidIcon,
  SparkleStrokeIcon,
  WrenchStrokeIcon,
} from "@liteds/icons-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AgentCard } from "@/components/ui/agent-card";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Button } from "@/components/ui/button";
import { Checkpoint } from "@/components/ui/checkpoint";
import { DiffViewer } from "@/components/ui/diff-viewer";
import { ImageGeneration, type GeneratedImage } from "@/components/ui/image-generation";
import { Plan } from "@/components/ui/plan";
import type { QueueItem } from "@/components/ui/queue";
import { RunTimeline, type RunSpan } from "@/components/ui/run-timeline";
import { StackTrace } from "@/components/ui/stack-trace";
import type { WorkStatus } from "@/components/ui/status-mark";
import { SubagentTree } from "@/components/ui/subagent-tree";
import { TaskList } from "@/components/ui/task-list";
import { Terminal } from "@/components/ui/terminal";
import { TestResults, type TestSuite } from "@/components/ui/test-results";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Transcript, type TranscriptSegment } from "@/components/ui/transcript";
import { VoiceInput, type VoiceInputProps } from "@/components/ui/voice-input";
import type { VoiceOrbStatus } from "@/components/ui/voice-orb";
import { WebPreview, type WebPreviewDevice } from "@/components/ui/web-preview";
import type { WorkflowStep } from "@/components/ui/workflow-canvas";
import { agentDemo as c } from "@/content/agent-demo";

/**
 * Working demos of the AI agent and media components, for the docs pages and the component preview. The runs are played
 * from `agentDemo` after a press on Run: no network, no microphone.
 */

// These three use a library (Motion, React Flow): every docs page knows all demos, so only their own pages load it.
const Queue = dynamic(() => import("@/components/ui/queue").then((m) => m.Queue));
const VoiceOrb = dynamic(() => import("@/components/ui/voice-orb").then((m) => m.VoiceOrb));
const WorkflowCanvas = dynamic(() => import("@/components/ui/workflow-canvas").then((m) => m.WorkflowCanvas));

/** A counter that goes from `from` to `to` after `start()`, one step every `ms`. */
function useRun(from: number, to: number, ms: number) {
  const [step, setStep] = useState(from);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 >= to) setRunning(false);
    }, ms);
    return () => clearTimeout(timer);
  }, [running, step, to, ms]);
  return {
    step,
    running,
    start: () => {
      setStep(0);
      setRunning(true);
    },
  };
}

function RunButton({ run, again = false }: { run: { running: boolean; start: () => void }; again?: boolean }) {
  return (
    <Button size="sm" variant="secondary" aria-disabled={run.running || undefined} onClick={() => !run.running && run.start()}>
      <PlaySolidIcon aria-hidden="true" />
      {again ? c.runAgain : c.run}
    </Button>
  );
}

const Stack = ({ children, className = "max-w-120" }: { children: ReactNode; className?: string }) => (
  <div className={`flex w-full flex-col items-center gap-4 ${className}`}>{children}</div>
);

/** `writing` plays the plan coming in. */
export function PlanDemo({ writing = false }: { writing?: boolean }) {
  const [approved, setApproved] = useState(false);
  const run = useRun(writing ? 1 : c.plan.steps.length, c.plan.steps.length, 900);
  const plan = (
    <Plan
      title={c.plan.title}
      summary={c.plan.summary}
      steps={[...c.plan.steps].slice(0, run.step)}
      status={approved ? "approved" : run.step < c.plan.steps.length ? "writing" : "ready"}
      note={c.plan.note}
      onStart={() => setApproved(true)}
      onEdit={() => undefined}
    />
  );
  if (!writing) return <Stack>{plan}</Stack>;
  return (
    <Stack>
      {plan}
      <RunButton
        run={{
          ...run,
          start: () => {
            setApproved(false);
            run.start();
          },
        }}
      />
    </Stack>
  );
}

export function TaskListDemo({ error = false }: { error?: boolean }) {
  const run = useRun(2, c.tasks.length, 1400);
  const status = (i: number): WorkStatus => (i < run.step ? "done" : i === run.step ? "running" : "pending");
  if (error)
    return (
      <TaskList
        className="max-w-120"
        tasks={c.tasks.map((task, i) => ({
          ...task,
          status: i === 3 ? "error" : i === 2 ? "skipped" : "done",
          details: i === 3 ? c.taskError : undefined,
        }))}
      />
    );
  return (
    <Stack>
      <TaskList
        tasks={c.tasks.map((task, i) => ({ ...task, status: status(i), details: status(i) === "running" ? task.details : undefined }))}
      />
      <RunButton run={run} again />
    </Stack>
  );
}

export function CheckpointDemo() {
  const [restored, setRestored] = useState(false);
  return (
    <Checkpoint
      title={c.checkpoint.title}
      details={c.checkpoint.details}
      warning={c.checkpoint.warning}
      restored={restored}
      onRestore={() => setRestored(true)}
      className="max-w-140"
    />
  );
}

export function QueueDemo() {
  const [items, setItems] = useState<QueueItem[]>([...c.queue]);
  const remove = (item: QueueItem) => setItems((now) => now.filter((other) => other.id !== item.id));
  return (
    <Stack>
      <Queue items={items} onItemsChange={setItems} onSendNow={remove} onEdit={remove} />
      {items.length === 0 && (
        <Button size="sm" variant="secondary" onClick={() => setItems([...c.queue])}>
          {c.reset}
        </Button>
      )}
    </Stack>
  );
}

export function AgentCardDemo({ waiting = false }: { waiting?: boolean }) {
  const [stopped, setStopped] = useState(false);
  const { research, writer } = c.agents;
  if (waiting)
    return (
      <AgentCard
        className="max-w-100"
        icon={<PencilStrokeIcon />}
        name={writer.name}
        role={writer.role}
        status="waiting"
        activity={writer.activity}
        actions={<Button size="sm">{c.agents.answer}</Button>}
      />
    );
  return (
    <AgentCard
      className="max-w-100"
      icon={<MagnifyingStrokeIcon />}
      name={research.name}
      role={research.role}
      status={stopped ? "skipped" : "running"}
      activity={research.activity}
      tools={[...research.tools]}
      facts={[...research.facts]}
      actions={
        <Button size="sm" variant="secondary" onClick={() => setStopped(!stopped)}>
          {stopped ? c.run : c.agents.stop}
        </Button>
      }
    />
  );
}

export function SubagentTreeDemo() {
  const [open, setOpen] = useState("research");
  return <SubagentTree className="max-w-120" agents={c.tree} value={open} onValueChange={setOpen} />;
}

export function RunTimelineDemo({ live = false }: { live?: boolean }) {
  const total = 15800;
  const run = useRun(live ? 40 : 79, 79, 100);
  const now = run.step * 200;
  const spans: RunSpan[] = [...c.timeline];
  if (!live) return <RunTimeline className="max-w-160" spans={spans} />;
  return (
    <Stack className="max-w-160">
      <RunTimeline
        spans={spans.filter((span) => span.start <= now).map((span) => ({ ...span, end: (span.end ?? total) <= now ? span.end : undefined }))}
        now={now}
      />
      <RunButton run={run} />
    </Stack>
  );
}

export function ArtifactPanelDemo() {
  const [version, setVersion] = useState(c.artifact.versions.length - 1);
  const heading = c.artifact.versions[version];
  const { text, action } = c.artifact;
  return (
    <div className="h-90 w-full max-w-160">
      <ArtifactPanel
        title={c.artifact.title}
        type={c.artifact.type}
        icon={<GlobeSimpleStrokeIcon />}
        version={version}
        versions={c.artifact.versions.length}
        onVersionChange={setVersion}
        onDownload={() => undefined}
        code={`<main>\n  <h1>${heading}</h1>\n  <p>${text}</p>\n  <a href="/last">${action}</a>\n</main>`}
        preview={
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-h3 text-fg">{heading}</p>
            <p className="max-w-80 text-small text-fg-muted">{text}</p>
            <Button className="mt-2">{action}</Button>
          </div>
        }
      />
    </div>
  );
}

export function DiffViewerDemo({ split = false }: { split?: boolean }) {
  const [view, setView] = useState<"unified" | "split">(split ? "split" : "unified");
  const [status, setStatus] = useState<"waiting" | "accepted" | "rejected">("waiting");
  return (
    <DiffViewer
      name={c.diff.name}
      before={c.diff.before}
      after={c.diff.after}
      context={1}
      view={view}
      onViewChange={setView}
      status={split ? undefined : status}
      onAccept={() => setStatus("accepted")}
      onReject={() => setStatus("rejected")}
    />
  );
}

export function TerminalDemo({ failed = false }: { failed?: boolean }) {
  const { title, install, test } = c.terminal;
  const run = useRun(test.lines.length, test.lines.length, 500);
  if (failed) return <Terminal className="max-w-140" title={title} entries={[{ id: "build", ...c.terminal.failed, exitCode: 1 }]} />;
  const done = run.step >= test.lines.length;
  return (
    <Stack className="max-w-140">
      <Terminal
        title={title}
        entries={[
          { id: "install", ...install, exitCode: 0 },
          { id: "test", command: test.command, output: test.lines.slice(0, run.step).join("\n"), exitCode: done ? 0 : undefined },
        ]}
      />
      <RunButton run={run} again />
    </Stack>
  );
}

export function StackTraceDemo() {
  return <StackTrace className="max-w-160" stack={c.stack.text} excerpt={c.stack.excerpt} onOpen={() => undefined} />;
}

export function TestResultsDemo() {
  const run = useRun(0, 2, 1200);
  const suites = c.tests.map(
    (suite): TestSuite => ({
      name: suite.name,
      tests: suite.tests.map((test) =>
        test.status !== "failed" || (!run.running && run.step === 0)
          ? test
          : { id: test.id, name: test.name, time: run.running ? undefined : test.time, status: run.running ? "running" : "passed" },
      ),
    }),
  );
  return <TestResults className="max-w-140" suites={suites} onRerun={run.start} />;
}

export function WebPreviewDemo({ error = false }: { error?: boolean }) {
  const [device, setDevice] = useState<WebPreviewDevice>("desktop");
  return (
    <div className="h-90 w-full">
      <WebPreview
        title={c.web.title}
        html={c.web.html}
        address={c.web.address}
        status={error ? "error" : "ready"}
        device={device}
        onDeviceChange={setDevice}
      />
    </div>
  );
}

/** A made-up voice: words of a different length and loudness with short pauses. */
const speech = (t: number) => Math.max(0, Math.sin(t * 1.9)) * (0.45 + 0.35 * Math.sin(t * 11) + 0.2 * Math.sin(t * 23));

function useSpeech(on: boolean) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!on) return;
    const start = performance.now();
    const timer = setInterval(() => setLevel(Math.max(0, Math.min(1, speech((performance.now() - start) / 1000)))), 80);
    return () => clearInterval(timer);
  }, [on]);
  return on ? level : 0;
}

export function VoiceInputDemo({ status: initial = "idle" }: { status?: VoiceInputProps["status"] }) {
  const [status, setStatus] = useState(initial);
  const [result, setResult] = useState("");
  const level = useSpeech(status === "listening");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="flex w-full max-w-100 flex-col items-center gap-4">
      <VoiceInput
        className="justify-center"
        status={status}
        level={level}
        onStart={() => {
          setResult("");
          setStatus("listening");
        }}
        onCancel={() => setStatus("idle")}
        onFinish={() => {
          setStatus("processing");
          timer.current = setTimeout(() => {
            setStatus("idle");
            setResult(c.voice.result);
          }, 1400);
        }}
      />
      <p role="status" className="min-h-5 text-small text-fg-muted">
        {result && (
          <>
            {c.voice.said} <span className="text-fg">{result}</span>
          </>
        )}
      </p>
    </div>
  );
}

export function VoiceOrbDemo() {
  const [status, setStatus] = useState<VoiceOrbStatus>("idle");
  const level = useSpeech(status === "listening" || status === "speaking");
  return (
    <div className="flex flex-col items-center gap-8">
      <VoiceOrb status={status} level={level} showLabel />
      <ToggleGroup type="single" value={status} onValueChange={(next) => next && setStatus(next as VoiceOrbStatus)} aria-label={c.voice.pick} className="max-w-full">
        {(Object.keys(c.voice.states) as VoiceOrbStatus[]).map((name) => (
          <ToggleGroupItem key={name} value={name} className="max-sm:px-2 max-sm:text-caption">
            {c.voice.states[name]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

export function TranscriptDemo({ live = false }: { live?: boolean }) {
  const segments: TranscriptSegment[] = [...c.transcript];
  const end = segments[segments.length - 1].end;
  const [time, setTime] = useState(5.6);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((now) => Math.min(end, now + 0.1)), 100);
    return () => clearInterval(timer);
  }, [playing, end]);
  const on = playing && time < end;
  const run = useRun(3, segments.length, 1600);
  if (live)
    return (
      <Stack>
        <Transcript
          className="h-60"
          segments={segments.slice(0, Math.max(1, run.step)).map((segment, i) => ({ ...segment, interim: run.running && i === run.step - 1 }))}
        />
        <RunButton run={run} />
      </Stack>
    );
  return (
    <Stack>
      <Transcript className="h-60" segments={segments} time={time} onSeek={setTime} />
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          if (time >= end) setTime(0);
          setPlaying(!on);
        }}
      >
        {on ? <PauseSolidIcon aria-hidden="true" /> : <PlaySolidIcon aria-hidden="true" />}
        {on ? c.pause : c.play}
      </Button>
    </Stack>
  );
}

/** `state` shows one still moment; without it, Run plays the whole way. */
export function ImageGenerationDemo({ state }: { state?: "creating" | "error" }) {
  const { items, prompt } = c.images;
  const [chosen, setChosen] = useState<string>();
  const run = useRun(26, 26, 200);
  const [failed, setFailed] = useState(state === "error");
  if (state) {
    const images: GeneratedImage[] = [
      state === "creating" ? { ...items[0], status: "creating", progress: 45 } : { ...items[0], status: failed ? "error" : "done" },
      state === "creating" ? { ...items[1], status: "waiting", src: undefined } : items[1],
    ];
    return <ImageGeneration className="max-w-100" images={images} onRetry={() => setFailed(false)} />;
  }
  const images = items.map((image, i): GeneratedImage => {
    // Each image starts a little after the one before it.
    const progress = Math.min(100, Math.max(0, (run.step - 2 - i * 2) * 6));
    if (progress >= 100 || !run.running) return { ...image, status: "done" };
    return { ...image, status: progress > 0 ? "creating" : "waiting", progress, src: progress > 20 ? image.src : undefined };
  });
  return (
    <Stack className="max-w-100">
      <ImageGeneration images={images} prompt={prompt} value={chosen} onValueChange={setChosen} onDownload={() => undefined} />
      <RunButton run={run} again />
    </Stack>
  );
}

const STEP_ICONS = {
  form: <FileTextStrokeIcon />,
  model: <SparkleStrokeIcon />,
  tool: <WrenchStrokeIcon />,
  mail: <EnvelopeStrokeIcon />,
};

const PHONE = "(max-width: 40rem)";
const watchPhone = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function WorkflowCanvasDemo({ down: always = false }: { down?: boolean }) {
  const phone = useSyncExternalStore(watchPhone, () => window.matchMedia(PHONE).matches, () => false);
  const down = always || phone;
  const { steps, links } = c.workflow;
  const [chosen, setChosen] = useState<string>();
  const run = useRun(2, 4, 1600);
  // Column by column: the form, sorting, then the answer and the ticket together, then the email.
  const column = [0, 1, 2, 2, 3];
  const list = steps.map(
    (step, i): WorkflowStep => ({
      ...step,
      icon: STEP_ICONS[step.icon],
      status: column[i] < run.step ? "done" : column[i] === run.step ? "running" : "pending",
    }),
  );
  return (
    <Stack className="max-w-none">
      <WorkflowCanvas
        key={down ? "down" : "right"}
        className={down ? "h-120" : "h-90"}
        steps={list}
        links={[...links]}
        direction={down ? "down" : "right"}
        value={chosen}
        onValueChange={setChosen}
        onStepMove={down ? undefined : () => undefined}
      />
      <RunButton run={run} again />
    </Stack>
  );
}
