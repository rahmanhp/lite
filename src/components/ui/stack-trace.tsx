"use client";

import { ChevronDownStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-react";
import { useMemo, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { CopyButton } from "./code-block";

const LABELS = {
  frames: "Where it happened",
  /** The button for the frames of packages and the runtime. */
  library: (count: number) => (count === 1 ? "1 library call" : `${count} library calls`),
  anonymous: "anonymous",
  copy: "Copy error",
  copied: "Copied",
  open: (place: string) => `Open ${place}`,
};

export type StackFrame = {
  /** Name of the function. */
  name?: string;
  file: string;
  line?: number;
  column?: number;
  /** From a package or the runtime, not from your own code. */
  library?: boolean;
};

export type StackExcerpt = {
  /** Number of the first line. */
  start: number;
  code: string;
  /** The line that failed. */
  line: number;
};

export type StackTraceProps = Omit<ComponentProps<"section">, "children"> & {
  /** The `stack` of an error, as V8 (Chrome, Node.js), Firefox or Safari writes it. */
  stack: string;
  /** The code around the place that failed. */
  excerpt?: StackExcerpt;
  /** Makes the places of your own code buttons, for opening them in an editor. */
  onOpen?: (frame: StackFrame) => void;
  labels?: Partial<typeof LABELS>;
};

const LIBRARY = /node_modules|^node:|^internal\/|\/deps\/|<anonymous>|^webpack|\[native code\]/;

/** The name and message of an error, and its frames, from the text of `error.stack`. */
export function parseStack(stack: string): { name: string; message: string; frames: StackFrame[] } {
  const frames: StackFrame[] = [];
  const head: string[] = [];
  for (const row of stack.split("\n")) {
    const text = row.trim();
    // "at name (file:1:2)" or "at file:1:2" in V8, "name@file:1:2" in Firefox and Safari.
    const found = /^at (?:(.*?) \()?(.*?)(?::(\d+))?(?::(\d+))?\)?$/.exec(text) ?? /^([^\s@]*)@(.*?)(?::(\d+))?(?::(\d+))?$/.exec(text);
    if (found) {
      const [, name, file, line, column] = found;
      frames.push({
        name: name || undefined,
        file: file.replace(/^file:\/\//, ""),
        line: line ? Number(line) : undefined,
        column: column ? Number(column) : undefined,
        library: LIBRARY.test(file),
      });
    } else if (frames.length === 0 && text) head.push(text);
  }
  const [, name, message] = /^(?:Uncaught )?([\w.$]*(?:Error|Exception|Warning))(?:\s\[.*?\])?:?\s*([\s\S]*)$/.exec(head.join("\n")) ?? [
    "",
    "Error",
    head.join("\n"),
  ];
  return { name, message, frames };
}

/**
 * An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
 * packages are folded, so your own files stand out. It reads the plain text of `error.stack`.
 */
export function StackTrace({ stack, excerpt, onOpen, labels, className, ...props }: StackTraceProps) {
  const l = { ...LABELS, ...labels };
  const { name, message, frames } = useMemo(() => parseStack(stack), [stack]);
  const [open, setOpen] = useState<number[]>([]);
  // Library calls next to each other become one row.
  const groups = frames.reduce<{ from: number; library: boolean; frames: StackFrame[] }[]>((list, frame, i) => {
    const last = list[list.length - 1];
    if (last && last.library === Boolean(frame.library)) last.frames.push(frame);
    else list.push({ from: i, library: Boolean(frame.library), frames: [frame] });
    return list;
  }, []);
  const row = "flex w-full flex-wrap items-baseline justify-between gap-x-4 px-4 py-1.5 text-left font-mono text-caption";

  const renderFrame = (frame: StackFrame, i: number) => {
    const place = `${frame.file.split("/").pop()}${frame.line ? `:${frame.line}` : ""}`;
    const content = (
      <>
        <span className={cn("wrap-anywhere", frame.library ? "text-fg-muted" : "font-medium text-fg")}>{frame.name ?? l.anonymous}</span>
        <span className={cn("wrap-anywhere", !frame.library && onOpen ? "text-link" : "text-fg-muted")}>
          {frame.file}
          {frame.line !== undefined && `:${frame.line}`}
          {frame.column !== undefined && `:${frame.column}`}
        </span>
      </>
    );
    return (
      <li key={i}>
        {!frame.library && onOpen ? (
          <button
            type="button"
            title={l.open(place)}
            onClick={() => onOpen(frame)}
            className={cn(row, "cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2")}
          >
            {content}
          </button>
        ) : (
          <div className={row}>{content}</div>
        )}
      </li>
    );
  };

  return (
    <section
      data-slot="stack-trace"
      aria-label={name}
      className={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <header className="flex items-start gap-3 py-3 pr-2 pl-4">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-danger-subtle text-danger">
          <WarningCircleStrokeIcon className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-caption font-medium text-danger">{name}</span>
          <span className="text-small font-medium wrap-anywhere whitespace-pre-line text-fg">{message}</span>
        </span>
        <CopyButton text={stack} label={l.copy} copiedLabel={l.copied} />
      </header>
      {excerpt && (
        <div tabIndex={0} role="group" aria-label={`${l.frames}, ${excerpt.line}`} className="overflow-x-auto border-t border-line bg-surface py-2 font-mono text-code focus-visible:-outline-offset-2">
          <pre className="w-fit min-w-full">
            {excerpt.code.split("\n").map((text, i) => {
              const failed = excerpt.start + i === excerpt.line;
              return (
                <span key={i} className={cn("flex pr-4", failed && "bg-danger-subtle")}>
                  <span
                    aria-hidden="true"
                    className={cn("w-13 shrink-0 border-l-2 pr-3 text-right text-caption leading-5 tabular-nums select-none", failed ? "border-danger text-danger" : "border-transparent text-fg-muted")}
                  >
                    {excerpt.start + i}
                  </span>
                  <span className="text-fg">{text || " "}</span>
                </span>
              );
            })}
          </pre>
        </div>
      )}
      {frames.length > 0 && (
        <ol role="list" aria-label={l.frames} className="border-t border-line py-1.5">
          {groups.map((group) => {
            if (!group.library) return group.frames.map((frame, i) => renderFrame(frame, group.from + i));
            const shown = open.includes(group.from);
            return (
              <li key={group.from}>
                <button
                  type="button"
                  aria-expanded={shown}
                  onClick={() => setOpen(shown ? open.filter((from) => from !== group.from) : [...open, group.from])}
                  className="flex w-full cursor-pointer items-center gap-1.5 px-4 py-1.5 text-left text-caption text-fg-muted transition-colors hover:bg-surface hover:text-fg focus-visible:-outline-offset-2"
                >
                  {l.library(group.frames.length)}
                  <ChevronDownStrokeIcon
                    aria-hidden="true"
                    className={cn("size-3 transition-transform duration-(--duration-slow)", shown && "rotate-180")}
                  />
                </button>
                {shown && <ol className="animate-fade-in">{group.frames.map((frame, i) => renderFrame(frame, group.from + i))}</ol>}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
