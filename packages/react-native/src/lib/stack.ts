export type StackFrame = {
  /** Name of the function. */
  name?: string;
  file: string;
  line?: number;
  column?: number;
  /** From a package or the runtime, not from your own code. */
  library?: boolean;
};

/** What comes from packages and the runtime, also the bundle of Hermes. */
const LIBRARY = /node_modules|^node:|^internal\/|\/deps\/|<anonymous>|^webpack|\[native code\]|InternalBytecode|^native$/;

/** Reads the `stack` of an error, as V8, Hermes, JavaScriptCore or Firefox write it. */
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

