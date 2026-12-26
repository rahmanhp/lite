/** @jsxImportSource preact */
import { terminalWindowStrokeIcon } from "@liteds/icons";
import { useLayoutEffect, useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { CopyButton } from "../code-block/preact";
import { StatusMark } from "../status-mark/preact";
import { CODES, COLORS, LABELS, plain, type TerminalEntry } from "./terminal";

const TerminalWindowStrokeIcon = createIcon(terminalWindowStrokeIcon);

export type TerminalProps = Omit<ComponentProps<"section">, "children" | "title"> & {
  /** Header text, such as the folder. */
  title?: string;
  entries: TerminalEntry[];
  /** The sign before a command. */
  prompt?: string;
  labels?: Partial<typeof LABELS>;
};
/** Text with ANSI codes as colored spans: colors, bold and dim. Every other code is dropped. */
function ansi(text: string): Content[] {
  const parts: Content[] = [];
  let color = "";
  let bold = false;
  let dim = false;
  let from = 0;
  const push = (to: number) => {
    if (to > from)
      parts.push(
        <span key={from} className={cn(dim ? "text-fg-muted" : color, bold && "font-semibold") || undefined}>
          {text.slice(from, to)}
        </span>,
      );
  };
  for (const match of text.matchAll(CODES)) {
    push(match.index);
    from = match.index + match[0].length;
    if (match[2] !== "m") continue;
    for (const code of (match[1] || "0").split(";").map(Number)) {
      if (code === 0) [color, bold, dim] = ["", false, false];
      else if (code === 1) bold = true;
      else if (code === 2) dim = true;
      else if (code === 22) [bold, dim] = [false, false];
      else if (code === 39) color = "";
      // The bright colors (91 to 96) look the same as the normal ones.
      else if (COLORS[code] || COLORS[code - 60]) color = COLORS[code] ?? COLORS[code - 60];
    }
  }
  push(text.length);
  return parts;
}
/**
 * The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the
 * reader is after scrolling up. A block cursor blinks while the last command runs.
 */
export function Terminal({ title, entries, prompt = "$", labels, className, ...props }: TerminalProps) {
  const l = { ...LABELS, ...labels };
  const view = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const last = entries[entries.length - 1];
  const running = last !== undefined && last.exitCode === undefined;
  const text = entries.map((entry) => `${prompt} ${entry.command}\n${plain(entry.output ?? "")}`.trimEnd()).join("\n");

  useLayoutEffect(() => {
    if (following.current && view.current) view.current.scrollTop = view.current.scrollHeight;
  }, [text]);

  return (
    <section
      data-slot="terminal"
      aria-label={title ?? l.title}
      className={cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-left", className)}
      {...props}
    >
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-line pr-1 pl-3">
        <TerminalWindowStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        <span className="min-w-0 flex-1 truncate text-caption font-medium text-fg">{title ?? l.title}</span>
        {last && (
          <span className="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
            <StatusMark status={running ? "running" : last.exitCode === 0 ? "done" : "error"} className="size-4" />
            <span role="status">{running ? l.running : l.done(last.exitCode ?? 0)}</span>
          </span>
        )}
        <CopyButton text={text} label={l.copy} copiedLabel={l.copied} />
      </header>
      <div
        ref={view}
        role="region"
        aria-label={l.output}
        tabIndex={0}
        onScroll={(event) => {
          const el = event.currentTarget;
          following.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="max-h-80 min-h-0 flex-1 overflow-y-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"
      >
        {entries.map((entry, i) => (
          <div key={entry.id} className={cn(i > 0 && "mt-3")}>
            <p className="wrap-anywhere whitespace-pre-wrap">
              <span aria-hidden="true" className="text-link select-none">
                {prompt}{" "}
              </span>
              <span className="font-medium">{entry.command}</span>
            </p>
            {entry.output && <pre className="mt-1 wrap-anywhere whitespace-pre-wrap">{ansi(entry.output)}</pre>}
          </div>
        ))}
        {running && <span aria-hidden="true" className="mt-1 inline-block h-4 w-2 animate-blink bg-fg align-middle" />}
      </div>
    </section>
  );
}
