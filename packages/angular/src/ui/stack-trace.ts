import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, signal } from "@angular/core";
import { chevronDownStrokeIcon, warningCircleStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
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

const row = "flex w-full flex-wrap items-baseline justify-between gap-x-4 px-4 py-1.5 text-left font-mono text-caption";

const place = (frame: StackFrame) => [frame.file, frame.line, frame.column].filter((part) => part !== undefined).join(":");

/** One call. Calls in your own code are buttons when there is something to open them with. */
@Component({
  selector: "lite-stack-trace-frame",
  imports: [NgTemplateOutlet],
  host: { style: "display: contents" },
  template: `
    <ng-template #content>
      <span [class]="cn('wrap-anywhere', frame().library ? 'text-fg-muted' : 'font-medium text-fg')">{{
        frame().name ?? labels().anonymous
      }}</span>
      <span [class]="cn('wrap-anywhere', !frame().library && onOpen() ? 'text-link' : 'text-fg-muted')">{{ place(frame()) }}</span>
    </ng-template>
    @if (!frame().library && onOpen()) {
      <button
        type="button"
        [attr.title]="labels().open(short())"
        (click)="onOpen()?.(frame())"
        [class]="cn(row, 'cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2')"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    } @else {
      <div [class]="row"><ng-container [ngTemplateOutlet]="content" /></div>
    }
  `,
})
class Frame {
  readonly frame = input.required<StackFrame>();
  readonly labels = input.required<typeof LABELS>();
  readonly onOpen = input<((frame: StackFrame) => void) | undefined>();
  protected readonly short = computed(() => {
    const { file, line } = this.frame();
    return `${file.split("/").pop()}${line ? `:${line}` : ""}`;
  });
  protected readonly cn = cn;
  protected readonly row = row;
  protected readonly place = place;
}

/**
 * An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
 * packages are folded, so your own files stand out. It reads the plain text of `error.stack`.
 */
@Component({
  selector: "[liteStackTrace]",
  imports: [CopyButton, Frame, Icon],
  host: { "data-slot": "stack-trace", "[attr.aria-label]": "ariaLabel() ?? error().name", "[class]": "classes()" },
  template: `
    @let excerpt = this.excerpt();
    <header class="flex items-start gap-3 py-3 pr-2 pl-4">
      <span aria-hidden="true" class="flex size-8 shrink-0 items-center justify-center rounded-md bg-danger-subtle text-danger">
        <svg [liteIcon]="warningCircleStrokeIcon" class="size-4"></svg>
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="text-caption font-medium text-danger">{{ error().name }}</span>
        <span class="text-small font-medium wrap-anywhere whitespace-pre-line text-fg">{{ error().message }}</span>
      </span>
      <lite-copy-button [text]="stack()" [label]="l().copy" [copiedLabel]="l().copied"></lite-copy-button>
    </header>
    @if (excerpt) {
      <div
        tabindex="0"
        role="group"
        [attr.aria-label]="l().frames + ', ' + excerpt.line"
        class="overflow-x-auto border-t border-line bg-surface py-2 font-mono text-code focus-visible:-outline-offset-2"
      >
        <pre
          class="w-fit min-w-full"
        >@for (text of excerpt.code.split('\\n'); track $index; let i = $index) {<span [class]="cn('flex pr-4', excerpt.start + i === excerpt.line && 'bg-danger-subtle')"><span aria-hidden="true" [class]="cn('w-13 shrink-0 border-l-2 pr-3 text-right text-caption leading-5 tabular-nums select-none', excerpt.start + i === excerpt.line ? 'border-danger text-danger' : 'border-transparent text-fg-muted')">{{ excerpt.start + i }}</span><span class="text-fg">{{ text || ' ' }}</span></span>}</pre>
      </div>
    }
    @if (error().frames.length > 0) {
      <ol role="list" [attr.aria-label]="l().frames" class="border-t border-line py-1.5">
        @for (group of groups(); track group.from) {
          @if (!group.library) {
            @for (frame of group.frames; track $index; let i = $index) {
              <li>
                <lite-stack-trace-frame [frame]="frame" [labels]="l()" [onOpen]="onOpen()" />
              </li>
            }
          } @else {
            <li>
              <button
                type="button"
                [attr.aria-expanded]="open().includes(group.from)"
                (click)="open.set(open().includes(group.from) ? open().filter((from) => from !== group.from) : [...open(), group.from])"
                class="flex w-full cursor-pointer items-center gap-1.5 px-4 py-1.5 text-left text-caption text-fg-muted transition-colors hover:bg-surface hover:text-fg focus-visible:-outline-offset-2"
              >
                {{ l().library(group.frames.length)
                }}<svg
                  [liteIcon]="chevronDownStrokeIcon"
                  [class]="cn('size-3 transition-transform duration-(--duration-slow)', open().includes(group.from) && 'rotate-180')"
                ></svg>
              </button>
              @if (open().includes(group.from)) {
                <ol class="animate-fade-in">
                  @for (frame of group.frames; track $index; let i = $index) {
                    <li>
                      <lite-stack-trace-frame [frame]="frame" [labels]="l()" [onOpen]="onOpen()" />
                    </li>
                  }
                </ol>
              }
            </li>
          }
        }
      </ol>
    }
  `,
})
export class StackTrace {
  /** The `stack` of an error, as V8 (Chrome, Node.js), Firefox or Safari writes it. */
  readonly stack = input.required<string>();
  /** The code around the place that failed. */
  readonly excerpt = input<StackExcerpt>();
  /** Makes the places of your own code buttons, for opening them in an editor. */
  readonly onOpen = input<((frame: StackFrame) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly error = computed(() => parseStack(this.stack()));
  protected readonly open = signal<number[]>([]);
  // Library calls next to each other become one row.
  protected readonly groups = computed(() =>
    this.error().frames.reduce<{ from: number; library: boolean; frames: StackFrame[] }[]>((list, frame, i) => {
      const last = list[list.length - 1];
      if (last && last.library === Boolean(frame.library)) last.frames.push(frame);
      else list.push({ from: i, library: Boolean(frame.library), frames: [frame] });
      return list;
    }, []),
  );
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()));
  protected readonly warningCircleStrokeIcon = warningCircleStrokeIcon;
  protected readonly cn = cn;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
}
