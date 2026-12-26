import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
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

export type StackTraceProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** The `stack` of an error, as V8 (Chrome, Node.js), Firefox or Safari writes it. */
  stack: string;
  /** The code around the place that failed. */
  excerpt?: StackExcerpt;
  /** Makes the places of your own code buttons, for opening them in an editor. */
  onOpen?: (frame: StackFrame) => void;
  labels?: Partial<typeof LABELS>;
};

export const LIBRARY = /node_modules|^node:|^internal\/|\/deps\/|<anonymous>|^webpack|\[native code\]/;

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
