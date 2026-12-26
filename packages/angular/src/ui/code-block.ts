import { NgTemplateOutlet } from "@angular/common";
import { afterRenderEffect, booleanAttribute, Component, computed, input, signal } from "@angular/core";
import { checkStrokeIcon, copyStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { useFilled } from "@/lib/render";
import { IconButton } from "./icon-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

/**
 * A Ghost icon button that copies `text`. Its tooltip names the action on hover and says "Copied" for 2 seconds after a
 * click (the icon turns into a check), and the result is announced to screen readers.
 */
@Component({
  selector: "lite-copy-button",
  imports: [Attrs, Icon, IconButton, Portal, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger],
  host: { style: "display: contents" },
  template: `
    <ng-container liteTooltipProvider>
      <ng-container liteTooltip [open]="copied() || hover()" (openChange)="hover.set($event)">
        <button
          liteTooltipTrigger
          liteIconButton
          [size]="size()"
          [aria-label]="copied() ? copiedLabel() : label()"
          (click)="onIconButtonClick()"
          [class]="userClass()"
          [liteAttrs]="this"
        >
          @if (copied()) {
            <svg [liteIcon]="checkStrokeIcon"></svg>
          } @else {
            <svg [liteIcon]="copyStrokeIcon"></svg>
          }
        </button>
        <div *litePortal liteTooltipContent aria-hidden="true">{{ copied() ? copiedLabel() : label() }}</div>
      </ng-container>
    </ng-container>
    <span role="status" class="sr-only">{{ copied() ? copiedLabel() : "" }}</span>
  `,
})
export class CopyButton extends InnerAttrs {
  readonly size = input<"sm" | "md" | "lg">("sm");
  readonly text = input.required<string>();
  readonly label = input.required<string>();
  readonly copiedLabel = input.required<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly copied = signal(false);
  protected readonly hover = signal(false);
  protected async onIconButtonClick() {
    await navigator.clipboard?.writeText(this.text());
    this.copied.set(true);
  }
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly copyStrokeIcon = copyStrokeIcon;
  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      if (!this.copied()) return;
      const timer = setTimeout(() => this.copied.set(false), 2000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}

/** Figma `Web / Code Block`: an r8 `surface` frame, a 40px header with a Ghost copy button, Lite Mono (Code) body. */
@Component({
  selector: "[liteCodeBlock]",
  imports: [CopyButton, NgTemplateOutlet],
  host: { "[attr.title]": "null", "data-slot": "code-block", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (title()) {
      <figcaption class="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
        <span class="truncate text-caption font-medium text-fg-muted">{{ title() }}</span>
        @if (copyButton()) {
          <lite-copy-button
            [text]="code()"
            [label]="copyLabel()"
            [copiedLabel]="copiedLabel()"
            [class]="cn(!title() && 'absolute top-2 right-2')"
          ></lite-copy-button>
        }
      </figcaption>
    }
    @if (!title()) {
      @if (copyButton()) {
        <lite-copy-button
          [text]="code()"
          [label]="copyLabel()"
          [copiedLabel]="copiedLabel()"
          [class]="cn(!title() && 'absolute top-2 right-2')"
        ></lite-copy-button>
      }
    }
    <!-- Focusable so keyboard users can scroll a long line sideways. -->
    <pre
      tabindex="0"
      [class]="cn('overflow-x-auto p-4 focus-visible:-outline-offset-2 font-mono text-code text-fg', !title() && copyButton() && 'pr-12')"
    ><code>@if (filled(children)) {<ng-container [ngTemplateOutlet]="children" />} @else {{{ code() }}}</code></pre>
  `,
})
export class CodeBlock {
  readonly title = input<string>();
  readonly code = input.required<string>();
  readonly copyLabel = input.required<string>();
  /** Announced and shown on the button for a moment after copying. */
  readonly copiedLabel = input.required<string>();
  /** Set to false when a copy button for the same code sits elsewhere, such as the header of a block frame. */
  readonly copyButton = input(true, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("relative w-full overflow-hidden rounded-md border border-line bg-surface", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly filled = useFilled();
}
