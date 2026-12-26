/** @jsxImportSource preact */
import { arrowRightStrokeIcon, checkStrokeIcon } from "@liteds/icons";
import { type PointerEvent, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { Spinner } from "../spinner/preact";
import { ENOUGH, HANDLE, LABELS, PAD } from "./swipe-to-confirm";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const ArrowRightStrokeIcon = createIcon(arrowRightStrokeIcon);

export type SwipeToConfirmProps = Omit<ComponentProps<"div">, "children"> & {
  /** What the swipe does, such as "Swipe to pay $24.00". */
  label: string;
  /** Return a promise to show a spinner until it settles. When it fails, the handle goes back. */
  onConfirm: () => void | Promise<unknown>;
  /** The icon on the handle. */
  icon?: Content;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};
/**
 * A handle that people pull across to say yes, for a payment or an order on a phone. A light press only nudges it, so
 * nothing happens by accident. With a keyboard or a screen reader the handle is a button.
 */
export function SwipeToConfirm({ label, onConfirm, icon, disabled = false, labels, className, ...props }: SwipeToConfirmProps) {
  const l = { ...LABELS, ...labels };
  const track = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const [x, setX] = useState(0);
  /** How much of the way is done, from 0 to 1. */
  const [share, setShare] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [nudge, setNudge] = useState(false);
  const idle = state === "idle" && !disabled;

  const way = () => Math.max(1, (track.current?.clientWidth ?? 0) - HANDLE - PAD * 2);
  const confirm = async () => {
    setState("loading");
    try {
      await onConfirm();
      setState("done");
    } catch {
      setState("idle");
      setX(0);
    }
  };
  const onPointerUp = () => {
    if (from.current === null) return;
    from.current = null;
    setDragging(false);
    setShare(0);
    if (share >= ENOUGH) {
      setX(way());
      void confirm();
    } else {
      setNudge(x < 4);
      setX(0);
    }
  };

  const ended = state !== "idle";
  return (
    <div
      ref={track}
      data-slot="swipe-to-confirm"
      data-state={state}
      className={cn(
        "relative h-14 w-full max-w-90 overflow-hidden rounded-full border border-line bg-muted select-none",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 flex items-center justify-center pr-6 pl-16 text-center text-small font-medium text-fg-muted transition-opacity",
          idle && !dragging && x === 0 && "animate-shimmer bg-shimmer",
        )}
        style={{ opacity: ended ? 0 : dragging ? 1 - Math.min(1, share / 0.6) : 1 }}
      >
        {label}
      </span>
      {/* The trail behind the handle. */}
      <span
        aria-hidden="true"
        style={{ width: ended ? "100%" : x + HANDLE + PAD * 2 }}
        className={cn(
          "absolute inset-y-0 left-0 flex items-center justify-center rounded-full text-small font-medium",
          !dragging && "transition-[width,background-color] duration-(--duration-slow) ease-out",
          state === "done" ? "bg-success-subtle text-success" : "bg-primary-subtle text-link",
          !ended && x === 0 && "opacity-0",
        )}
      >
        {ended && <span className="animate-fade-in">{state === "done" ? l.done : l.loading}</span>}
      </span>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        aria-disabled={ended || undefined}
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
          if (!idle || event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          from.current = event.clientX;
          setNudge(false);
          setDragging(true);
        }}
        onPointerMove={(event) => {
          if (from.current === null) return;
          const next = Math.max(0, Math.min(way(), event.clientX - from.current));
          setX(next);
          setShare(next / way());
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={(event) => {
          // A press from a keyboard or a screen reader has no `detail`; one from a finger or mouse only nudges.
          if (event.detail !== 0 || !idle) return;
          setX(way());
          void confirm();
        }}
        onAnimationEnd={() => setNudge(false)}
        style={{ left: PAD + x }}
        className={cn(
          "absolute top-1 flex size-11.5 cursor-grab touch-none items-center justify-center rounded-full text-primary-fg shadow-sm active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5",
          !dragging && "transition-[left,background-color] duration-(--duration-spring-snappy) ease-spring-snappy",
          state === "done" ? "bg-success text-bg" : "bg-primary",
          ended && "cursor-default active:cursor-default",
          nudge && "animate-shake",
        )}
      >
        {state === "loading" ? (
          <Spinner size={20} />
        ) : state === "done" ? (
          <CheckStrokeIcon aria-hidden="true" className="animate-spring-in" />
        ) : (
          (icon ?? <ArrowRightStrokeIcon aria-hidden="true" />)
        )}
      </button>
      <span role="status" className="sr-only">
        {state === "done" ? l.done : state === "loading" ? l.loading : ""}
      </span>
    </div>
  );
}
