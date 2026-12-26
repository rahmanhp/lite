import { booleanAttribute, Component, computed, inject, input, model, numberAttribute } from "@angular/core";
import {
  cancelStrokeIcon,
  codeStrokeIcon,
  downloadSimpleStrokeIcon,
  eyeStrokeIcon,
  fileTextStrokeIcon,
  fullscreenEnterStrokeIcon,
  fullscreenExitStrokeIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { watch } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { BranchSwitcher } from "./branch-switcher";
import { CopyButton } from "./code-block";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";
import { Tabs, TabsButton, TabsPanel, TabsRow } from "./tabs";

const LABELS = {
  preview: "Preview",
  code: "Code",
  view: "View",
  copy: "Copy",
  copied: "Copied",
  download: "Download",
  expand: "Full screen",
  collapse: "Exit full screen",
  close: "Close",
  writing: "Writing",
};

const tab =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 max-sm:px-1.5 text-caption font-medium text-fg-muted transition-colors hover:text-fg data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm focus-visible:outline-none [&_svg]:size-3.5";

/**
 * The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version
 * and what you can do with it, then the work itself, as a preview or as code. It fills the height of its parent.
 */
@Component({
  selector: "[liteArtifactPanel]",
  imports: [BranchSwitcher, CopyButton, Icon, IconButton, Render, Spinner, TabsButton, TabsPanel, TabsRow],
  hostDirectives: [Tabs],
  host: {
    "data-slot": "artifact-panel",
    "[attr.title]": "null",
    "[attr.data-status]": "status()",
    "[attr.aria-label]": "ariaLabel() ?? title()",
    "[class]": "classes()",
  },
  template: `
    <header class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-2 pr-2 pl-3 max-sm:gap-x-1 max-sm:pl-2">
      <span class="flex min-w-32 flex-1 items-center gap-2.5">
        <span
          aria-hidden="true"
          class="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-4"
        >
          @if (status() === "writing") {
            <svg liteSpinner [size]="16" class="[&_circle]:stroke-line-strong"></svg>
          } @else {
            @if (icon()) {
              <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
            } @else {
              <svg [liteIcon]="fileTextStrokeIcon"></svg>
            }
          }
        </span>
        <span class="flex min-w-0 flex-col">
          <span class="truncate text-small font-medium text-fg">{{ title() }}</span>
          <span role="status" class="truncate text-caption text-fg-muted">{{ status() === "writing" ? l().writing : type() }}</span>
        </span>
      </span>
      <span class="flex shrink-0 items-center sm:gap-1">
        <lite-branch-switcher [index]="version()" [count]="versions()" (indexChange)="version.set($event)"></lite-branch-switcher>
        @if (code() !== undefined) {
          <lite-copy-button [text]="code() ?? ''" [label]="l().copy" [copiedLabel]="l().copied"></lite-copy-button>
        }
        @if (onDownload()) {
          <button liteIconButton size="sm" [aria-label]="l().download" (click)="onDownload()?.()">
            <svg [liteIcon]="downloadSimpleStrokeIcon"></svg>
          </button>
        }
        @if (expandable()) {
          <button liteIconButton size="sm" [aria-label]="expanded() ? l().collapse : l().expand" (click)="expanded.set(!expanded())">
            @if (expanded()) {
              <svg [liteIcon]="fullscreenExitStrokeIcon"></svg>
            } @else {
              <svg [liteIcon]="fullscreenEnterStrokeIcon"></svg>
            }
          </button>
        }
        @if (onClose()) {
          <button liteIconButton size="sm" [aria-label]="l().close" (click)="onClose()?.()">
            <svg [liteIcon]="cancelStrokeIcon"></svg>
          </button>
        }
      </span>
      @if (both()) {
        <div liteTabsRow [aria-label]="l().view" class="inline-flex rounded-md bg-muted p-0.5">
          <button liteTabsButton value="preview" [class]="tab">
            <svg [liteIcon]="eyeStrokeIcon" class="max-sm:hidden"></svg>{{ l().preview }}
          </button>
          <button liteTabsButton value="code" [class]="tab">
            <svg [liteIcon]="codeStrokeIcon" class="max-sm:hidden"></svg>{{ l().code }}
          </button>
        </div>
      }
    </header>
    @if (both()) {
      <div liteTabsPanel value="preview" class="min-h-0 flex-1 animate-fade-in overflow-auto focus-visible:-outline-offset-2">
        <ng-container *liteRender="preview(); let text">{{ text }}</ng-container>
      </div>
      <div liteTabsPanel value="code" tabindex="-1" class="min-h-0 flex-1 animate-fade-in">
        <pre
          tabindex="0"
          class="h-full overflow-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"
        ><code>@if (codeView()) {<ng-container *liteRender="codeView(); let text">{{ text }}</ng-container>} @else {{{ code() }}}</code></pre>
      </div>
    } @else {
      <div class="min-h-0 flex-1 overflow-auto">
        @if (preview()) {
          <ng-container *liteRender="preview(); let text">{{ text }}</ng-container>
        } @else {
          <pre
            tabindex="0"
            class="h-full overflow-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"
          ><code>@if (codeView()) {<ng-container *liteRender="codeView(); let text">{{ text }}</ng-container>} @else {{{ code() }}}</code></pre>
        }
      </div>
    }
  `,
})
export class ArtifactPanel {
  readonly title = input.required<string>();
  /** The kind of work, such as "Document" or "Web page". */
  readonly type = input<string>();
  readonly icon = input<Content>();
  /** The finished work, as people will see it. */
  readonly preview = input<Content>();
  /** Its source. With both, Preview and Code show up as two views. */
  readonly code = input<string>();
  /** Highlighted code, shown instead of the plain `code`. */
  readonly codeView = input<Content>();
  /** `writing` shows a spinner next to the type while the work comes in. */
  readonly status = input<"ready" | "writing">("ready");
  /** The version on screen, from 0, and how many there are. */
  readonly version = model(0);
  readonly versions = input(1, { transform: numberAttribute });
  readonly onDownload = input<(() => void) | undefined>();
  /** Shows Full screen, which changes `expanded`. */
  readonly expandable = input(false, { transform: booleanAttribute });
  readonly expanded = model(false);
  /** Shows Close when set. */
  readonly onClose = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly both = computed(() => this.preview() !== undefined && this.code() !== undefined);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly fileTextStrokeIcon = fileTextStrokeIcon;
  protected readonly downloadSimpleStrokeIcon = downloadSimpleStrokeIcon;
  protected readonly fullscreenExitStrokeIcon = fullscreenExitStrokeIcon;
  protected readonly fullscreenEnterStrokeIcon = fullscreenEnterStrokeIcon;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly tab = tab;
  protected readonly eyeStrokeIcon = eyeStrokeIcon;
  protected readonly codeStrokeIcon = codeStrokeIcon;
  constructor() {
    const tabs = inject(Tabs);
    watch(
      () => this.preview() === undefined,
      (codeOnly) => tabs.value.set(codeOnly ? "code" : "preview"),
      true,
    );
  }
}
