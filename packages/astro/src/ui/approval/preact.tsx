/** @jsxImportSource preact */
import { cancelStrokeIcon, checkStrokeIcon, shieldCheckStrokeIcon } from "@liteds/icons";
import { useEffect, useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { LABELS } from "./approval";

const ShieldCheckStrokeIcon = createIcon(shieldCheckStrokeIcon);
const CheckStrokeIcon = createIcon(checkStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);

export type ApprovalProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** The action as a short question, such as "Send this email?". */
  title: string;
  /** Who or what it touches, and if it can be undone. */
  details?: string;
  /** Hides the buttons after an answer. */
  status?: "waiting" | "approved" | "denied";
  /** The line after an answer, such as "Allowed once, at 9:41". */
  result?: string;
  onAllow?: (scope: "once" | "always") => void;
  onDeny?: () => void;
  /** Set to false for actions that need a yes every time, such as a payment. */
  allowAlways?: boolean;
  labels?: Partial<typeof LABELS>;
};
const TILES = {
  waiting: ["bg-warning-subtle text-warning", ShieldCheckStrokeIcon],
  approved: ["bg-success-subtle text-success", CheckStrokeIcon],
  denied: ["bg-muted text-fg-muted", CancelStrokeIcon],
} as const;
/**
 * Figma `Web / Approval`: a yes or no before the assistant does something that matters. The card stays in the
 * conversation and never takes the focus when it appears; after the answer it says what was chosen.
 */
export function Approval({
  title,
  details,
  status = "waiting",
  result,
  onAllow,
  onDeny,
  allowAlways = true,
  labels,
  className,
  ...props
}: ApprovalProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const card = useRef<HTMLDivElement>(null);
  const answered = useRef(false);
  const waiting = status === "waiting";
  // The buttons go away after an answer: keep the focus on the card instead of losing it.
  useEffect(() => {
    if (!waiting && answered.current) card.current?.focus({ preventScroll: true });
    answered.current = false;
  }, [waiting]);
  const answer = (run?: () => void) => () => {
    answered.current = true;
    run?.();
  };
  const [tile, Icon] = TILES[status];
  const line = waiting ? details : (result ?? l[status]);

  return (
    <div
      ref={card}
      data-slot="approval"
      data-status={status}
      role="group"
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      aria-describedby={line ? `${id}-details` : undefined}
      className={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", className)}
      {...props}
    >
      <div className={cn("flex gap-3", waiting ? "items-start" : "items-center")}>
        <span
          aria-hidden="true"
          className={cn("flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4", tile)}
        >
          <Icon />
        </span>
        <div aria-live="polite" className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p id={`${id}-title`} className="text-small font-medium text-fg">
            {title}
          </p>
          {line && (
            <p id={`${id}-details`} className="text-caption text-fg-muted">
              {line}
            </p>
          )}
        </div>
      </div>
      {waiting && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={answer(onDeny)}>
            {l.deny}
          </Button>
          {allowAlways && (
            <Button size="sm" variant="secondary" onClick={answer(() => onAllow?.("always"))}>
              {l.always}
            </Button>
          )}
          <Button size="sm" onClick={answer(() => onAllow?.("once"))}>
            {l.once}
          </Button>
        </div>
      )}
    </div>
  );
}
