import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input } from "@angular/core";
import { sparkleStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, useFilled, useIsText, Render } from "@/lib/render";
import { Button } from "./button";

const LABELS = {
  user: "You",
  assistant: "Assistant",
  error: "The reply stopped before it was finished.",
  retry: "Try again",
};

/** Figma `Assistant mark`: a round `primary-subtle` tile with a sparkle. 28px next to a message, 44px in a welcome. */
@Component({
  selector: "[liteAssistantMark]",
  imports: [Icon, NgTemplateOutlet],
  host: { "data-slot": "assistant-mark", "aria-hidden": "true", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (filled(children)) {
      <ng-container [ngTemplateOutlet]="children" />
    } @else {
      <svg [liteIcon]="sparkleStrokeIcon"></svg>
    }
  `,
})
export class AssistantMark {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-link [&_svg]:size-[57%]", this.userClass()),
  );
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly filled = useFilled();
}

/**
 * Figma `Web / Message`: one turn. People get a bubble (`muted`, radius xl, 80% wide at most) at the end side; the
 * assistant gets the full width, because replies are long and can hold lists, tables and code.
 */
@Component({
  selector: "[liteMessage]",
  imports: [AssistantMark, Button, NgTemplateOutlet, Render],
  host: {
    "data-slot": "message",
    "[attr.data-from]": "from()",
    "[attr.data-status]": "from() === 'user' ? null : status()",
    "[attr.aria-busy]": "from() !== 'user' && writing() ? true : null",
    "[class]": "classes()",
  },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (from() === "user") {
      <div class="max-w-4/5 rounded-xl bg-muted px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap text-fg">
        <span class="sr-only">{{ l().user }}:</span>
        <ng-container [ngTemplateOutlet]="children" />
      </div>
    } @else {
      @if (mark()) {
        <ng-container *liteRender="mark(); let text">{{ text }}</ng-container>
      } @else {
        <span liteAssistantMark></span>
      }
      <div class="flex min-w-0 flex-1 flex-col gap-2 pt-1">
        <span class="sr-only">{{ l().assistant }}:</span>
        @if (filled(children)) {
          <!-- The cursor follows the last line: after the text, or at the end of the last block. -->
          <div
            [class]="
              cn(
                'flex flex-col gap-3 text-small wrap-anywhere text-fg',
                isText(children) && 'whitespace-pre-wrap',
                writing() &&
                  '*:last:after:ml-1.5 *:last:after:inline-block *:last:after:size-2 *:last:after:animate-pulse *:last:after:rounded-full *:last:after:bg-fg *:last:after:content-[\\'\\'] motion-reduce:*:last:after:animate-none'
              )
            "
          >
            @if (isText(children)) {
              <p>
                <ng-container [ngTemplateOutlet]="children" />
              </p>
            } @else {
              <ng-container [ngTemplateOutlet]="children" />
            }
          </div>
        }
        @if (status() === "error") {
          <p role="alert" class="text-small text-fg">
            @if (error()) {
              <ng-container *liteRender="error(); let text">{{ text }}</ng-container>
            } @else {
              {{ l().error }}
            }
          </p>
          @if (onRetry()) {
            <button liteButton size="sm" variant="secondary" class="w-fit" (click)="onRetry()?.()">{{ l().retry }}</button>
          }
        }
        @if (status() === "done") {
          <ng-container *liteRender="actions(); let text">{{ text }}</ng-container>
        }
      </div>
    }
  `,
})
export class Message {
  /** Who is speaking. */
  readonly from = input<"user" | "assistant">("assistant");
  /** `writing` shows a round cursor, `error` shows what went wrong and Try again. */
  readonly status = input<"done" | "writing" | "error">("done");
  /** Row under a finished reply, such as Message Actions. */
  readonly actions = input<Content>();
  /** What went wrong, in words. */
  readonly error = input<Content>();
  /** Shows Try again after an error. */
  readonly onRetry = input<(() => void) | undefined>();
  /** Replaces the mark of the assistant, such as an Avatar. */
  readonly mark = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly writing = computed(() => this.status() === "writing");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full animate-message-in motion-reduce:animate-none", this.from() === "user" ? "justify-end" : "gap-3", this.userClass()),
  );
  protected readonly isText = useIsText();
  protected readonly cn = cn;
  protected readonly filled = useFilled();
}
