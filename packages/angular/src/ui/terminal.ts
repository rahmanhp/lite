import { afterRenderEffect, Component, computed, ElementRef, input, viewChild } from "@angular/core";
import { terminalWindowStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { CopyButton } from "./code-block";
import { StatusMark } from "./status-mark";

const LABELS = {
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

const COLORS: Record<number, string> = {
  31: "text-danger",
  32: "text-success",
  33: "text-warning",
  34: "text-link",
  35: "text-link",
  36: "text-info",
  90: "text-fg-muted",
};

/** The character that starts every ANSI code. */
const ESCAPE = String.fromCharCode(27);

const CODES = new RegExp(`${ESCAPE}\\[([0-9;?]*)([A-Za-z])`, "g");

const plain = (text: string) => text.replace(CODES, "");

/** Text with ANSI codes as colored spans: colors, bold and dim. Every other code is dropped. */
function ansi(text: string): Content[] {
  const parts: Content[] = [];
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

/**
 * The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the
 * reader is after scrolling up. A block cursor blinks while the last command runs.
 */
@Component({
  selector: "[liteTerminal]",
  imports: [CopyButton, Icon, Render, StatusMark],
  host: {
    "[attr.title]": "null",
    "data-slot": "terminal",
    "[attr.aria-label]": "ariaLabel() ?? (title() ?? l().title)",
    "[class]": "classes()",
  },
  template: `
    <header class="flex h-10 shrink-0 items-center gap-2 border-b border-line pr-1 pl-3">
      <svg [liteIcon]="terminalWindowStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
      <span class="min-w-0 flex-1 truncate text-caption font-medium text-fg">{{ title() ?? l().title }}</span>
      @if (last()) {
        <span class="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
          <span liteStatusMark [status]="running() ? 'running' : last().exitCode === 0 ? 'done' : 'error'" class="size-4"></span>
          <span role="status">{{ running() ? l().running : l().done(last().exitCode ?? 0) }}</span>
        </span>
      }
      <lite-copy-button [text]="text()" [label]="l().copy" [copiedLabel]="l().copied"></lite-copy-button>
    </header>
    <div
      #viewRef
      role="region"
      [attr.aria-label]="l().output"
      tabindex="0"
      (scroll)="onDivScroll($event)"
      class="max-h-80 min-h-0 flex-1 overflow-y-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"
    >
      @for (entry of entries(); track entry.id; let i = $index) {
        <div [class]="cn(i > 0 && 'mt-3')">
          <p class="wrap-anywhere whitespace-pre-wrap">
            <span aria-hidden="true" class="text-link select-none">{{ prompt() }}</span>
            <span class="font-medium">{{ entry.command }}</span>
          </p>
          @if (entry.output) {
            <pre
              class="mt-1 wrap-anywhere whitespace-pre-wrap"
            ><ng-container *liteRender="ansi(entry.output); let text">{{ text }}</ng-container></pre>
          }
        </div>
      }
      @if (running()) {
        <span aria-hidden="true" class="mt-1 inline-block h-4 w-2 animate-blink bg-fg align-middle"></span>
      }
    </div>
  `,
})
export class Terminal {
  /** Header text, such as the folder. */
  readonly title = input<string>();
  readonly entries = input.required<TerminalEntry[]>();
  /** The sign before a command. */
  readonly prompt = input("$");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly viewRef = viewChild<unknown, ElementRef<HTMLDivElement>>("viewRef", { read: ElementRef });
  protected readonly view = elementOf(this.viewRef);
  private following = true;
  protected readonly last = computed(() => this.entries()[this.entries().length - 1]);
  protected readonly running = computed(() => this.last() !== undefined && this.last().exitCode === undefined);
  protected readonly text = computed(() =>
    this.entries()
      .map((entry) => `${this.prompt()} ${entry.command}\n${plain(entry.output ?? "")}`.trimEnd())
      .join("\n"),
  );
  protected onDivScroll(event: Event) {
    const el = event.currentTarget as HTMLDivElement;
    this.following = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-left", this.userClass()),
  );
  protected readonly terminalWindowStrokeIcon = terminalWindowStrokeIcon;
  protected readonly cn = cn;
  protected readonly ansi = ansi;
  constructor() {
    afterRenderEffect(() => {
      const view = this.view();
      this.text();
      if (this.following && view) view.scrollTop = view.scrollHeight;
    });
  }
}
