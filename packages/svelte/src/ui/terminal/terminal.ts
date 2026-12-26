import type { HTMLAttributes } from "svelte/elements";
import { cn } from "@/lib/cn";

export const LABELS = {
  title: "Terminal",
  output: "Terminal output",
  copy: "Copy output",
  copied: "Copied",
  running: "Running",
  done: (code: number) => (code === 0 ? "Finished" : `Stopped with exit code ${code}`),
};

export type TerminalEntry = {
  id: string;
  command: string;
  /** What the command printed. Colors written as ANSI codes are shown with Lite colors. */
  output?: string;
  /** 0 when it worked. Leave it out while the command runs. */
  exitCode?: number;
};

export type TerminalProps = Omit<HTMLAttributes<HTMLElement>, "children" | "title"> & {
  /** Header text, such as the folder. */
  title?: string;
  entries: TerminalEntry[];
  /** The sign before a command. */
  prompt?: string;
  labels?: Partial<typeof LABELS>;
};

export const COLORS: Record<number, string> = {
  31: "text-danger",
  32: "text-success",
  33: "text-warning",
  34: "text-link",
  35: "text-link",
  36: "text-info",
  90: "text-fg-muted",
};

/** The character that starts every ANSI code. */
export const ESCAPE = String.fromCharCode(27);

export const CODES = new RegExp(`${ESCAPE}\\[([0-9;?]*)([A-Za-z])`, "g");

export const plain = (text: string) => text.replace(CODES, "");

/** Text with ANSI codes as parts with their classes: colors, bold and dim. Every other code is dropped. */
export function ansi(text: string) {
  const parts: { text: string; class?: string }[] = [];
  let color = "";
  let bold = false;
  let dim = false;
  let from = 0;
  const push = (to: number) => {
    if (to > from)
      parts.push({ text: text.slice(from, to), class: cn(dim ? "text-fg-muted" : color, bold && "font-semibold") || undefined });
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
