import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, forwardRef, input } from "@angular/core";
import { brainStrokeIcon, chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { watch } from "@/lib/reactive";
import { useFilled } from "@/lib/render";
import { CollapsibleButton, CollapsiblePanel, CollapsibleRoot } from "./collapsible";
import { Spinner } from "./spinner";

const LABELS = {
  thinking: "Thinking",
  /** Without `seconds`, the label only says that it is done. */
  done: (seconds?: number) =>
    seconds === undefined ? "Thought about it" : seconds === 1 ? "Thought for 1 second" : `Thought for ${seconds} seconds`,
};

const row = "flex min-h-7 w-fit items-center gap-2 rounded-sm text-left text-small text-fg-muted";

/**
 * Figma `Web / Reasoning`: a quiet header (28px) that says the assistant is thinking, then how long it took, and opens
 * the steps next to a 2px line. Closed by default, so the reply comes first.
 */
@Component({
  selector: "[liteReasoning]",
  imports: [CollapsibleButton, CollapsiblePanel, Icon, NgTemplateOutlet, Spinner],
  host: { "data-slot": "reasoning", "[attr.data-status]": "status()", "[class]": "classes()" },
  providers: [{ provide: CollapsibleRoot, useExisting: forwardRef(() => Reasoning) }],
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (filled(children)) {
      <button liteCollapsibleButton [class]="cn(row, 'group cursor-pointer transition-colors hover:text-fg')">
        @if (thinking()) {
          <svg liteSpinner [size]="16"></svg>
        } @else {
          <svg [liteIcon]="brainStrokeIcon" class="size-4 shrink-0"></svg>
        }
        {{ thinking() ? l().thinking : l().done(seconds())
        }}<svg
          [liteIcon]="chevronDownStrokeIcon"
          class="size-3.5 shrink-0 transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
        ></svg>
      </button>
    } @else {
      <div [class]="row">
        @if (thinking()) {
          <svg liteSpinner [size]="16"></svg>
        } @else {
          <svg [liteIcon]="brainStrokeIcon" class="size-4 shrink-0"></svg>
        }
        {{ thinking() ? l().thinking : l().done(seconds()) }}
      </div>
    }
    <!-- The steps are never read out loud while they are written; only the start is announced. -->
    <span role="status" class="sr-only">{{ thinking() ? l().thinking : "" }}</span>
    <div liteCollapsiblePanel class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
      <div class="mt-2 flex flex-col gap-2.5 border-l-2 border-line pl-4 text-small text-fg-muted">
        <ng-container [ngTemplateOutlet]="children" />
      </div>
    </div>
  `,
})
export class Reasoning extends CollapsibleRoot {
  /** Open while the assistant thinks, until the person opens or closes it. */
  readonly openWhileThinking = input(false, { transform: booleanAttribute });
  readonly status = input<"thinking" | "done">("done");
  /** Time shown in the label once it is done. */
  readonly seconds = input<number>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly thinking = computed(() => this.status() === "thinking");
  constructor() {
    super();
    let own = false;
    watch(
      () => this.thinking() && this.openWhileThinking(),
      (open) => {
        // Only what opened by itself closes by itself.
        if (open === this.open() || (!open && !own)) return;
        own = open;
        this.open.set(open);
      },
      true,
    );
    watch(
      () => this.open(),
      (open) => (own = own && open),
    );
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full", this.userClass()));
  protected readonly filled = useFilled();
  protected readonly cn = cn;
  protected readonly row = row;
  protected readonly brainStrokeIcon = brainStrokeIcon;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
}
