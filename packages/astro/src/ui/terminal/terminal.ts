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
