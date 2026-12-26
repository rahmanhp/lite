/** @jsxImportSource preact */
import { frameCornersStrokeIcon, minusStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/compat";
import { isCalm } from "@/lib/browser/motion";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { IconButton } from "../icon-button/preact";
import { StatusMark } from "../status-mark/preact";
import { clampZoom, fitTo, HEIGHT, LABELS, layout, route, WIDTH, type WorkflowLink, type WorkflowStep } from "./workflow-canvas";

const FrameCornersStrokeIcon = createIcon(frameCornersStrokeIcon);
const MinusStrokeIcon = createIcon(minusStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);

export type WorkflowCanvasProps = Omit<ComponentProps<"div">, "children" | "ref"> & {
  steps: WorkflowStep[];
  links: WorkflowLink[];
  direction?: "right" | "down";
  /** Id of the chosen step. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Lets people drag the steps. Called with the new place. */
  onStepMove?: (id: string, position: { x: number; y: number }) => void;
  labels?: Partial<typeof LABELS>;
};

type Point = { x: number; y: number };
type View = Point & { zoom: number };

const FRAMES = "@keyframes liteds-flow { from { stroke-dashoffset: 11; } }";

/**
 * The steps of an automation and how they connect. Steps are laid out by themselves, or stay where you put them; the
 * line into a running step moves, and finished lines turn green. Drag to look around, pinch to zoom. It fills the
 * height of its parent.
 */
export function WorkflowCanvas({ steps, links, direction = "right", value, onValueChange, onStepMove, labels, className, ...props }: WorkflowCanvasProps) {
  const l = { ...LABELS, ...labels };
  const down = direction === "down";
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View | null>(null);
  const [glide, setGlide] = useState(false);
  const [moved, setMoved] = useState<Record<string, Point>>({});
  // Another direction lays everything out again.
  const [seen, setSeen] = useState(down);
  if (seen !== down) {
    setSeen(down);
    setMoved({});
  }
  const spots = useMemo(() => layout(steps, links, down), [steps, links, down]);
  const spotOf = (step: WorkflowStep): Point => moved[step.id] ?? step.position ?? spots.get(step.id) ?? { x: 0, y: 0 };
  const byId = new Map(steps.map((step) => [step.id, step]));

  const latest = useRef({ steps, spotOf, view, onStepMove });
  latest.current = { steps, spotOf, view, onStepMove };

  const show = (next: View) => {
    if (!isCalm()) {
      setGlide(true);
      setTimeout(() => setGlide(false), 260);
    }
    setView(next);
  };
  const fitted = () => {
    const box = root.current;
    const all = latest.current.steps.map(latest.current.spotOf);
    return box && all.length ? fitTo(all, box.clientWidth, box.clientHeight) : { x: 0, y: 0, zoom: 1 };
  };
  /** Zooms while the point under the pointer stays where it is. */
  const zoomTo = (old: View, zoom: number, at: Point): View => {
    const next = clampZoom(zoom);
    return { zoom: next, x: at.x - ((at.x - old.x) / old.zoom) * next, y: at.y - ((at.y - old.y) / old.zoom) * next };
  };
  const zoomBy = (by: number) => {
    const box = root.current!;
    if (view) show(zoomTo(view, view.zoom * by, { x: box.clientWidth / 2, y: box.clientHeight / 2 }));
  };

  useLayoutEffect(() => {
    const box = root.current!;
    // It can start without a size, in a closed tab for example.
    const watch = new ResizeObserver(() => !latest.current.view && box.clientWidth > 0 && setView(fitted()));
    watch.observe(box);
    if (box.clientWidth > 0) setView(fitted());
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const box = root.current!;
    const place = (event: { clientX: number; clientY: number }) => {
      const at = box.getBoundingClientRect();
      return { x: event.clientX - at.left, y: event.clientY - at.top };
    };
    // The page scrolls with the wheel; zoom with a pinch, Ctrl or ⌘ and the wheel, or the buttons.
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      setView((old) => old && zoomTo(old, old.zoom * 2 ** (-event.deltaY * (event.deltaMode ? 0.05 : 0.008)), place(event)));
    };
    const fingers = new Map<number, Point>();
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (event.button !== 0 || target.closest("[data-canvas-controls]") || (target.closest("[data-step]") && latest.current.onStepMove)) return;
      fingers.set(event.pointerId, place(event));
      if (!target.closest("[data-step]")) box.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      const was = fingers.get(event.pointerId);
      if (!was) return;
      const now = place(event);
      const other = [...fingers].find(([key]) => key !== event.pointerId)?.[1];
      fingers.set(event.pointerId, now);
      setView((old) => {
        if (!old) return old;
        if (!other) return { ...old, x: old.x + now.x - was.x, y: old.y + now.y - was.y };
        const apart = (a: Point) => Math.hypot(a.x - other.x, a.y - other.y) || 1;
        const next = zoomTo(old, (old.zoom * apart(now)) / apart(was), { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 });
        return { ...next, x: next.x + (now.x - was.x) / 2, y: next.y + (now.y - was.y) / 2 };
      });
    };
    const onUp = (event: PointerEvent) => void fingers.delete(event.pointerId);
    box.addEventListener("wheel", onWheel, { passive: false });
    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
    return () => {
      box.removeEventListener("wheel", onWheel);
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const grab = useRef<{ id: string; from: Point; at: Point; far: boolean } | null>(null);
  const status = new Map(steps.map((step) => [step.id, step.status ?? "pending"]));
  const handle = "absolute size-2 rounded-full border border-line-strong bg-bg";
  const move = (step: WorkflowStep, to: Point) => {
    setMoved((old) => ({ ...old, [step.id]: to }));
    return to;
  };

  return (
    <div
      ref={root}
      data-slot="workflow-canvas"
      role="group"
      aria-label={l.canvas}
      className={cn("relative h-full min-h-60 w-full cursor-grab touch-none overflow-hidden rounded-xl border border-line bg-surface select-none active:cursor-grabbing", className)}
      {...props}
    >
      <style>{FRAMES}</style>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <pattern
          id={`${id}-dots`}
          width={20}
          height={20}
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(${view?.x ?? 0} ${view?.y ?? 0}) scale(${view?.zoom ?? 1})`}
        >
          <circle cx={0.75} cy={0.75} r={0.75} className="fill-line-strong" />
        </pattern>
        <rect width="100%" height="100%" fill={`url(#${id}-dots)`} />
      </svg>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          transform: view ? `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` : undefined,
          transition: glide ? "transform 250ms ease-out" : undefined,
          visibility: view ? undefined : "hidden",
        }}
      >
        <svg aria-hidden="true" width={1} height={1} className="pointer-events-none absolute top-0 left-0 overflow-visible">
          <marker id={`${id}-arrow`} viewBox="-10 -10 20 20" markerWidth={12.5} markerHeight={12.5} orient="auto-start-reverse" markerUnits="userSpaceOnUse">
            <polyline points="-5,-4 0,0 -5,4" fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-line-strong" />
          </marker>
          {links.map((link) => {
            const [from, to] = [byId.get(link.from), byId.get(link.to)];
            if (!from || !to) return null;
            const [a, b] = [spotOf(from), spotOf(to)];
            const line = route(
              down ? { x: a.x + WIDTH / 2, y: a.y + HEIGHT } : { x: a.x + WIDTH, y: a.y + HEIGHT / 2 },
              down ? { x: b.x + WIDTH / 2, y: b.y } : { x: b.x, y: b.y + HEIGHT / 2 },
              down,
            );
            const ends = [status.get(link.from), status.get(link.to)];
            const running = ends[0] === "done" && (ends[1] === "running" || ends[1] === "waiting");
            const done = ends[0] === "done" && ends[1] === "done";
            const width = (link.label?.length ?? 0) * 6.2 + 8;
            return (
              <g key={`${link.from}-${link.to}`}>
                <path
                  d={line.d}
                  fill="none"
                  strokeWidth={1.5}
                  strokeDasharray={running ? "6 5" : undefined}
                  style={running && !isCalm() ? { animation: "liteds-flow 600ms linear infinite" } : undefined}
                  markerEnd={running || done ? undefined : `url(#${id}-arrow)`}
                  className={cn("transition-[stroke] duration-(--duration-slow)", running ? "stroke-link" : done ? "stroke-success" : "stroke-line-strong")}
                />
                {link.label && (
                  <>
                    <rect x={line.label.x - width / 2} y={line.label.y - 10} width={width} height={20} rx={4} className="fill-surface" />
                    <text x={line.label.x} y={line.label.y} textAnchor="middle" dominantBaseline="central" className="fill-fg-muted text-caption">
                      {link.label}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
        {steps.map((step) => {
          const spot = spotOf(step);
          const now = step.status ?? "pending";
          const next = links.filter((link) => link.from === step.id).flatMap((link) => byId.get(link.to)?.title ?? []);
          return (
            <div
              key={step.id}
              data-step={step.id}
              role={onValueChange ? "button" : "group"}
              tabIndex={0}
              aria-label={[step.title, step.details, l.status[now], next.length ? l.next(next) : ""].filter(Boolean).join(", ")}
              aria-pressed={onValueChange ? step.id === value : undefined}
              aria-describedby={onValueChange || onStepMove ? `${id}-hint` : undefined}
              className={cn("absolute rounded-lg", onStepMove ? "cursor-grab active:cursor-grabbing" : onValueChange && "cursor-pointer")}
              style={{ left: spot.x, top: spot.y, width: WIDTH, height: HEIGHT }}
              onClick={() => !grab.current?.far && onValueChange?.(step.id)}
              onPointerDown={(event) => {
                grab.current = { id: step.id, from: { x: event.clientX, y: event.clientY }, at: spot, far: false };
              }}
              onPointerMove={(event) => {
                const held = grab.current;
                if (!held || held.id !== step.id || !event.buttons) return;
                const by = { x: event.clientX - held.from.x, y: event.clientY - held.from.y };
                if (!held.far && Math.hypot(by.x, by.y) < 4) return;
                held.far = true;
                if (!onStepMove || !view) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                move(step, { x: held.at.x + by.x / view.zoom, y: held.at.y + by.y / view.zoom });
              }}
              onPointerUp={() => {
                if (onStepMove && grab.current?.far) onStepMove(step.id, spotOf(step));
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onValueChange?.(step.id);
                }
                const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
                if (!by || !onStepMove || (onValueChange && step.id !== value)) return;
                event.preventDefault();
                const far = event.shiftKey ? 20 : 5;
                onStepMove(step.id, move(step, { x: spot.x + by[0] * far, y: spot.y + by[1] * far }));
              }}
            >
              <div
                data-status={now}
                className={cn(
                  "flex size-full items-center gap-2.5 rounded-lg border bg-bg px-3 text-left shadow-sm transition-[border-color,box-shadow]",
                  step.id === value
                    ? "border-ring ring-1 ring-ring"
                    : { pending: "border-line", running: "border-link", waiting: "border-warning", done: "border-line", error: "border-danger", skipped: "border-line" }[now],
                )}
              >
                <span className={cn(handle, down ? "top-0 left-1/2 -translate-1/2" : "top-1/2 left-0 -translate-1/2")} />
                {step.icon && <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-4">{step.icon}</span>}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-small font-medium text-fg">{step.title}</span>
                  {step.details && <span className={cn("truncate text-caption", now === "error" ? "text-danger" : "text-fg-muted")}>{step.details}</span>}
                </span>
                <StatusMark status={now} className={cn(now === "pending" && "text-line-strong")} />
                <span className={cn(handle, down ? "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" : "top-1/2 right-0 translate-x-1/2 -translate-y-1/2")} />
              </div>
            </div>
          );
        })}
      </div>
      <span id={`${id}-hint`} hidden>
        {onStepMove ? l.moveHint : l.hint}
      </span>
      <div data-canvas-controls="" className="absolute bottom-3 left-3 flex cursor-default rounded-md border border-line bg-bg shadow-sm">
        <IconButton size="sm" aria-label={l.zoomOut} onClick={() => zoomBy(1 / 1.2)}>
          <MinusStrokeIcon />
        </IconButton>
        <IconButton size="sm" aria-label={l.zoomIn} onClick={() => zoomBy(1.2)}>
          <PlusStrokeIcon />
        </IconButton>
        <IconButton size="sm" aria-label={l.fit} onClick={() => show(fitted())}>
          <FrameCornersStrokeIcon />
        </IconButton>
      </div>
    </div>
  );
}
