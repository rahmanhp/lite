import { Component, computed, inject, input } from "@angular/core";
import { chevronDownStrokeIcon, warningCircleStrokeIcon, wrenchStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { CollapsibleButton, CollapsiblePanel, CollapsibleRoot } from "./collapsible";
import { Spinner } from "./spinner";

const LABELS = { input: "Input", output: "Output", retry: "Try again" };

@Component({
  selector: "[liteToolCallData]",
  host: { class: "flex flex-col gap-1" },
  template: `
    @let value = this.value();
    <span class="text-caption text-fg-muted">{{ label() }}</span>
    <pre class="rounded-md bg-surface px-2.5 py-2 font-mono text-code wrap-anywhere whitespace-pre-wrap text-fg">{{
      typeof value === "string" ? value : JSON.stringify(value, null, 2)
    }}</pre>
  `,
})
class Data {
  readonly label = input.required<string>();
  readonly value = input.required<string | object>();
  protected readonly JSON = JSON;
}

const row = "flex min-w-0 flex-1 items-center gap-3";

/**
 * Figma `Web / Tool Call`: one thing the assistant does with a tool. A bordered card (radius lg) with a 32px icon tile,
 * the name and one line of details; the header opens the input and output. Closed by default, also after an error.
 */
@Component({
  selector: "[liteToolCall]",
  imports: [Button, CollapsibleButton, CollapsiblePanel, Data, Icon, Render, Spinner],
  host: { "[attr.name]": "null", "data-slot": "tool-call", "[attr.data-status]": "status()", "[class]": "classes()" },
  hostDirectives: [{ directive: CollapsibleRoot, inputs: ["open"], outputs: ["openChange"] }],
  template: `
    <div class="flex items-center gap-3">
      @if (hasData()) {
        <button liteCollapsibleButton [class]="cn(row, 'group cursor-pointer rounded-md')">
          <span
            aria-hidden="true"
            [class]="
              cn(
                'flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4',
                failed() ? 'bg-danger-subtle text-danger' : 'bg-muted text-fg-muted'
              )
            "
          >
            @if (status() === "running") {
              <svg liteSpinner [size]="16" class="[&_circle]:stroke-line-strong"></svg>
            } @else if (failed()) {
              <svg [liteIcon]="warningCircleStrokeIcon"></svg>
            } @else {
              @if (icon()) {
                <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
              } @else {
                <svg [liteIcon]="wrenchStrokeIcon"></svg>
              }
            }
          </span>
          <span class="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
            <span class="text-small font-medium text-fg">{{ name() }}</span>
            @if (details()) {
              <span [class]="cn('text-caption', failed() ? 'text-danger' : 'text-fg-muted')">{{ details() }}</span>
            }
          </span>
          <svg
            [liteIcon]="chevronDownStrokeIcon"
            class="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
          ></svg>
        </button>
      } @else {
        <div [class]="row">
          <span
            aria-hidden="true"
            [class]="
              cn(
                'flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4',
                failed() ? 'bg-danger-subtle text-danger' : 'bg-muted text-fg-muted'
              )
            "
          >
            @if (status() === "running") {
              <svg liteSpinner [size]="16" class="[&_circle]:stroke-line-strong"></svg>
            } @else if (failed()) {
              <svg [liteIcon]="warningCircleStrokeIcon"></svg>
            } @else {
              @if (icon()) {
                <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
              } @else {
                <svg [liteIcon]="wrenchStrokeIcon"></svg>
              }
            }
          </span>
          <span class="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
            <span class="text-small font-medium text-fg">{{ name() }}</span>
            @if (details()) {
              <span [class]="cn('text-caption', failed() ? 'text-danger' : 'text-fg-muted')">{{ details() }}</span>
            }
          </span>
        </div>
      }
      @if (failed() && onRetry()) {
        <button liteButton size="sm" variant="secondary" (click)="onRetry()?.()">{{ l().retry }}</button>
      }
    </div>
    <!-- Announces the start and the result once, not every change of the details. -->
    <span role="status" class="sr-only">{{ status() === "running" ? name() : [name(), details()].filter(Boolean).join(", ") }}</span>
    @if (hasData()) {
      <div liteCollapsiblePanel class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
        <div class="flex flex-col gap-3 pt-3">
          @if (input() !== undefined) {
            <div liteToolCallData [label]="l().input" [value]="input()!"></div>
          }
          @if (output() !== undefined) {
            <div liteToolCallData [label]="l().output" [value]="output()!"></div>
          }
        </div>
      </div>
    }
  `,
})
export class ToolCall {
  protected readonly collapsible = inject(CollapsibleRoot);
  /** What the tool does, for people: a verb and an object, such as "Search files". */
  readonly name = input.required<string>();
  readonly status = input<"running" | "done" | "error">("running");
  /** One line: what it is doing, what came out, or what went wrong. */
  readonly details = input<string>();
  /** The exact data, shown when it is open. Objects are written as JSON. */
  readonly input = input<string | object>();
  readonly output = input<string | object>();
  /** Icon of the tool. A wrench when left out. */
  readonly icon = input<Content>();
  /** Shows Try again after an error. */
  readonly onRetry = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly failed = computed(() => this.status() === "error");
  protected readonly hasData = computed(() => this.input() !== undefined || this.output() !== undefined);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full rounded-lg border border-line bg-bg px-3 py-2.5", this.userClass()));
  protected readonly cn = cn;
  protected readonly row = row;
  protected readonly warningCircleStrokeIcon = warningCircleStrokeIcon;
  protected readonly wrenchStrokeIcon = wrenchStrokeIcon;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly Boolean = Boolean;
}
