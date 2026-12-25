"use client";

import { CheckStrokeIcon } from "@liteds/icons-react";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const LABELS = {
  /** After a press that was too short. */
  hint: "Keep holding",
  /** After a press from a screen reader or voice control, which can't hold. */
  again: "Press again to confirm",
  done: "Done",
};

export type HoldToConfirmProps = Omit<ComponentProps<"button">, "onClick" | "children"> & {
  /** What happens, such as "Hold to delete". */
  children: ReactNode;
  icon?: ReactNode;
  onConfirm: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  tone?: "danger" | "primary";
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
};

const SIZES = {
  sm: "h-8 px-3 text-small [&_svg]:size-4",
  md: "h-9 px-4 text-small [&_svg]:size-4",
  lg: "h-11 px-5 text-body [&_svg]:size-5",
};
const TONES = {
  danger: ["bg-danger-subtle text-danger", "bg-danger-solid text-primary-fg"],
  primary: ["bg-primary-subtle text-link", "bg-primary text-primary-fg"],
};
/** How long a hint or "Done" stays, in milliseconds. */
const STAY = 2000;

/**
 * A button that needs a long press, for something that can't be undone. It fills while people hold it and empties when
 * they let go early. Space and Enter can be held as well; a press from a screen reader asks for a second one.
 */
export function HoldToConfirm({
  children,
  icon,
  onConfirm,
  duration = 1200,
  tone = "danger",
  size = "md",
  labels,
  className,
  disabled,
  ...props
}: HoldToConfirmProps) {
  const l = { ...LABELS, ...labels };
  const [state, setState] = useState<"idle" | "holding" | "hint" | "again" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const settle = (next: "hint" | "again" | "done") => {
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState("idle"), next === "again" ? STAY * 2 : STAY);
  };
  const confirm = () => {
    settle("done");
    onConfirm();
  };
  const start = () => {
    if (disabled || state === "holding" || state === "done") return;
    clearTimeout(timer.current);
    setState("holding");
    timer.current = setTimeout(confirm, duration);
  };
  const stop = () => state === "holding" && settle("hint");

  const [quiet, filled] = TONES[tone];
  const text = state === "hint" ? l.hint : state === "again" ? l.again : state === "done" ? l.done : children;
  const inside = (
    <>
      {state === "done" ? <CheckStrokeIcon aria-hidden="true" className="animate-spring-in" /> : icon}
      {text}
    </>
  );
  const face = "flex items-center justify-center gap-2 whitespace-nowrap";
  return (
    <>
      <button
        type="button"
        data-slot="hold-to-confirm"
        data-state={state}
        disabled={disabled}
        onPointerDown={(event) => event.button === 0 && start()}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (!event.repeat) start();
        }}
        onKeyUp={(event) => {
          if (event.key === " ") event.preventDefault();
          stop();
        }}
        onBlur={stop}
        onClick={(event) => {
          // `detail` is 0 for a press without a mouse, a finger or a key.
          if (event.detail !== 0 || state === "done") return;
          if (state === "again") confirm();
          else settle("again");
        }}
        className={cn(
          "relative inline-grid shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-md font-medium transition-transform duration-(--duration-fast) select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
          state === "holding" && "scale-[0.98]",
          quiet,
          SIZES[size],
          className,
        )}
        {...props}
      >
        <span className={cn(face, "col-start-1 row-start-1")}>
          {inside}
        </span>
        {/* The same words in the other color, uncovered from left to right while the button is held. */}
        <span
          aria-hidden="true"
          style={{
            clipPath: state === "holding" || state === "done" ? "inset(0)" : "inset(0 100% 0 0)",
            transition: `clip-path ${state === "holding" ? `${duration}ms linear` : "200ms ease-out"}`,
          }}
          className={cn(face, "absolute inset-0", filled)}
        >
          {inside}
        </span>
      </button>
      <span role="status" className="sr-only">
        {state === "idle" || state === "holding" ? "" : text}
      </span>
    </>
  );
}
