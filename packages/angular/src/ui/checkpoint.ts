import { booleanAttribute, Component, computed, input, signal } from "@angular/core";
import { arrowCounterClockwiseStrokeIcon, bookmarkStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, watchDrawn } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";

const LABELS = {
  restore: "Restore",
  /** The question after the first press. */
  question: "Go back to this point?",
  confirm: "Go back",
  cancel: "Cancel",
  restored: "Restored",
};

const line = "h-px min-w-4 flex-1 bg-line";

/**
 * A saved point in a conversation: a line across the page with a name, a time and Restore. Restore asks once in the
 * same place, because it takes later work away. Escape or Cancel goes back.
 */
@Component({
  selector: "[liteCheckpoint]",
  imports: [Button, Icon, Render],
  host: {
    "[attr.title]": "null",
    "data-slot": "checkpoint",
    "[attr.data-restored]": "restored() || undefined",
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? title()",
    "[attr.tabindex]": "tabindex() ?? -1",
    "(keydown)": "onDivKeydown($event)",
    "[class]": "classes()",
  },
  template: `
    <div class="flex w-full items-center gap-3">
      <span aria-hidden="true" [class]="line"></span>
      <span class="flex min-w-0 items-center gap-2 text-caption">
        <svg [liteIcon]="bookmarkStrokeIcon" [class]="cn('size-4 shrink-0', restored() ? 'text-link' : 'text-fg-muted')"></svg>
        <span class="truncate font-medium text-fg">{{ title() }}</span>
        @if (details()) {
          <span class="shrink-0 text-fg-muted">
            <ng-container *liteRender="details(); let text">{{ text }}</ng-container>
          </span>
        }
      </span>
      @if (restored()) {
        <span class="shrink-0 animate-spring-in rounded-full bg-primary-subtle px-2 py-0.5 text-caption font-medium text-link">{{
          l().restored
        }}</span>
      } @else if (onRestore() && !asking()) {
        <button liteButton size="sm" variant="ghost" data-action="restore" (click)="ask(true)" class="px-2 text-caption">
          <svg [liteIcon]="arrowCounterClockwiseStrokeIcon"></svg>{{ l().restore }}
        </button>
      }
      <span aria-hidden="true" [class]="line"></span>
    </div>
    @if (asking() && !restored()) {
      <div
        class="flex max-w-full animate-spring-in flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-lg border border-line bg-bg py-2 pr-2 pl-4 shadow-md"
      >
        <span class="mr-auto flex flex-col">
          <span class="text-small font-medium text-fg">{{ l().question }}</span>
          @if (warning()) {
            <span class="text-caption text-fg-muted">
              <ng-container *liteRender="warning(); let text">{{ text }}</ng-container>
            </span>
          }
        </span>
        <span class="flex gap-2">
          <button liteButton size="sm" variant="ghost" data-action="cancel" (click)="ask(false)">{{ l().cancel }}</button>
          <button liteButton size="sm" (click)="onButtonClick()">{{ l().confirm }}</button>
        </span>
      </div>
    }
    <span role="status" class="sr-only">{{ restored() ? title() + ", " + l().restored : "" }}</span>
  `,
})
export class Checkpoint {
  /** What was saved, such as "Before the new header". */
  readonly title = input.required<string>();
  /** When it was saved, or what changed since, such as "9:41". */
  readonly details = input<Content>();
  /** Shows Restore when set. Called after the question is answered with yes. */
  readonly onRestore = input<(() => void) | undefined>();
  /** This is where the conversation is now, after going back to it. */
  readonly restored = input(false, { transform: booleanAttribute });
  /** What is lost, asked before going back. */
  readonly warning = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly asking = signal(false);
  private readonly root = hostElement<HTMLDivElement>();
  private moved: "cancel" | "restore" | "root" | null = null;
  protected ask(next: boolean) {
    this.moved = next ? "cancel" : "restore";
    this.asking.set(next);
  }
  protected onDivKeydown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !this.asking()) return;
    event.stopPropagation();
    this.ask(false);
  }
  protected onButtonClick() {
    this.moved = "root";
    this.asking.set(false);
    this.onRestore()?.();
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col items-center gap-2 rounded-md text-left", this.userClass()));
  protected readonly line = line;
  protected readonly bookmarkStrokeIcon = bookmarkStrokeIcon;
  protected readonly cn = cn;
  protected readonly arrowCounterClockwiseStrokeIcon = arrowCounterClockwiseStrokeIcon;
  constructor() {
    // The buttons change places: the focus goes to the safe answer, then back to Restore, or to the line when it is gone.
    watchDrawn(
      () => [this.asking(), (() => this.restored())()] as const,
      () => {
        if (!this.moved) return;
        const target = this.moved === "root" ? null : this.root?.querySelector<HTMLElement>(`[data-action=${this.moved}]`);
        this.moved = null;
        (target ?? this.root)?.focus({ preventScroll: true });
      },
    );
  }
}
