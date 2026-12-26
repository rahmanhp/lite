/** @jsxImportSource preact */
import { arrowCounterClockwiseStrokeIcon, bookmarkStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { LABELS } from "./checkpoint";

const BookmarkStrokeIcon = createIcon(bookmarkStrokeIcon);
const ArrowCounterClockwiseStrokeIcon = createIcon(arrowCounterClockwiseStrokeIcon);

export type CheckpointProps = Omit<ComponentProps<"div">, "children" | "title"> & {
  /** What was saved, such as "Before the new header". */
  title: string;
  /** When it was saved, or what changed since, such as "9:41". */
  details?: Content;
  /** Shows Restore when set. Called after the question is answered with yes. */
  onRestore?: () => void;
  /** This is where the conversation is now, after going back to it. */
  restored?: boolean;
  /** What is lost, asked before going back. */
  warning?: Content;
  labels?: Partial<typeof LABELS>;
};
/**
 * A saved point in a conversation: a line across the page with a name, a time and Restore. Restore asks once in the
 * same place, because it takes later work away. Escape or Cancel goes back.
 */
export function Checkpoint({ title, details, onRestore, restored = false, warning, labels, className, ...props }: CheckpointProps) {
  const l = { ...LABELS, ...labels };
  const [asking, setAsking] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef<"cancel" | "restore" | "root" | null>(null);
  // The buttons change places: the focus goes to the safe answer, then back to Restore, or to the line when it is gone.
  useEffect(() => {
    if (!moved.current) return;
    const target = moved.current === "root" ? null : root.current?.querySelector<HTMLElement>(`[data-action=${moved.current}]`);
    moved.current = null;
    (target ?? root.current)?.focus({ preventScroll: true });
  }, [asking, restored]);
  const ask = (next: boolean) => {
    moved.current = next ? "cancel" : "restore";
    setAsking(next);
  };
  const line = "h-px min-w-4 flex-1 bg-line";

  return (
    <div
      ref={root}
      data-slot="checkpoint"
      data-restored={restored || undefined}
      role="group"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !asking) return;
        event.stopPropagation();
        ask(false);
      }}
      className={cn("flex w-full flex-col items-center gap-2 rounded-md text-left", className)}
      {...props}
    >
      <div className="flex w-full items-center gap-3">
        <span aria-hidden="true" className={line} />
        <span className="flex min-w-0 items-center gap-2 text-caption">
          <BookmarkStrokeIcon aria-hidden="true" className={cn("size-4 shrink-0", restored ? "text-link" : "text-fg-muted")} />
          <span className="truncate font-medium text-fg">{title}</span>
          {details && <span className="shrink-0 text-fg-muted">{details}</span>}
        </span>
        {restored ? (
          <span className="shrink-0 animate-spring-in rounded-full bg-primary-subtle px-2 py-0.5 text-caption font-medium text-link">
            {l.restored}
          </span>
        ) : (
          onRestore &&
          !asking && (
            <Button size="sm" variant="ghost" data-action="restore" onClick={() => ask(true)} className="px-2 text-caption">
              <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
              {l.restore}
            </Button>
          )
        )}
        <span aria-hidden="true" className={line} />
      </div>
      {asking && !restored && (
        <div className="flex max-w-full animate-spring-in flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-lg border border-line bg-bg py-2 pr-2 pl-4 shadow-md">
          <span className="mr-auto flex flex-col">
            <span className="text-small font-medium text-fg">{l.question}</span>
            {warning && <span className="text-caption text-fg-muted">{warning}</span>}
          </span>
          <span className="flex gap-2">
            <Button size="sm" variant="ghost" data-action="cancel" onClick={() => ask(false)}>
              {l.cancel}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                moved.current = "root";
                setAsking(false);
                onRestore?.();
              }}
            >
              {l.confirm}
            </Button>
          </span>
        </div>
      )}
      <span role="status" className="sr-only">
        {restored ? `${title}, ${l.restored}` : ""}
      </span>
    </div>
  );
}
