/** @jsxImportSource preact */
import { sparkleStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { LABELS } from "./message";

const SparkleStrokeIcon = createIcon(sparkleStrokeIcon);

/** Figma `Assistant mark`: a round `primary-subtle` tile with a sparkle. 28px next to a message, 44px in a welcome. */
export function AssistantMark({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="assistant-mark"
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-link [&_svg]:size-[57%]",
        className,
      )}
      {...props}
    >
      {children ?? <SparkleStrokeIcon />}
    </span>
  );
}
export type MessageProps = ComponentProps<"div"> & {
  /** Who is speaking. */
  from?: "user" | "assistant";
  /** `writing` shows a round cursor, `error` shows what went wrong and Try again. */
  status?: "done" | "writing" | "error";
  /** Row under a finished reply, such as Message Actions. */
  actions?: Content;
  /** What went wrong, in words. */
  error?: Content;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  /** Replaces the mark of the assistant, such as an Avatar. */
  mark?: Content;
  labels?: Partial<typeof LABELS>;
};
/**
 * Figma `Web / Message`: one turn. People get a bubble (`muted`, radius xl, 80% wide at most) at the end side; the
 * assistant gets the full width, because replies are long and can hold lists, tables and code.
 */
export function Message({
  from = "assistant",
  status = "done",
  actions,
  error,
  onRetry,
  mark,
  labels,
  className,
  children,
  ...props
}: MessageProps) {
  const l = { ...LABELS, ...labels };
  if (from === "user") {
    return (
      <div
        data-slot="message"
        data-from="user"
        className={cn("flex w-full animate-message-in justify-end motion-reduce:animate-none", className)}
        {...props}
      >
        <div className="max-w-4/5 rounded-xl bg-muted px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap text-fg">
          <span className="sr-only">{l.user}: </span>
          {children}
        </div>
      </div>
    );
  }
  const writing = status === "writing";
  const plain = typeof children === "string";
  return (
    <div
      data-slot="message"
      data-from="assistant"
      data-status={status}
      // Screen readers wait for the whole reply instead of reading it word by word.
      aria-busy={writing || undefined}
      className={cn("flex w-full animate-message-in gap-3 motion-reduce:animate-none", className)}
      {...props}
    >
      {mark ?? <AssistantMark />}
      <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
        <span className="sr-only">{l.assistant}: </span>
        {children !== undefined && children !== null && (
          <div
            className={cn(
              "flex flex-col gap-3 text-small wrap-anywhere text-fg",
              plain && "whitespace-pre-wrap",
              // The cursor follows the last line: after the text, or at the end of the last block.
              writing &&
                "*:last:after:ml-1.5 *:last:after:inline-block *:last:after:size-2 *:last:after:animate-pulse *:last:after:rounded-full *:last:after:bg-fg *:last:after:content-[''] motion-reduce:*:last:after:animate-none",
            )}
          >
            {plain ? <p>{children}</p> : children}
          </div>
        )}
        {status === "error" && (
          <>
            <p role="alert" className="text-small text-fg">
              {error ?? l.error}
            </p>
            {onRetry && (
              <Button size="sm" variant="secondary" className="w-fit" onClick={onRetry}>
                {l.retry}
              </Button>
            )}
          </>
        )}
        {status === "done" && actions}
      </div>
    </div>
  );
}
