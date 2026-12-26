import { booleanAttribute, Component, computed, inject, input, model } from "@angular/core";
import { calendarStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { uid } from "@/lib/reactive";
import { Calendar, type DateRange } from "./calendar";
import { Popover, PopoverPanel, PopoverTrigger } from "./popover";

const defaultFormat = (date: Date) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);

const triggerClass =
  "flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-small text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle data-[state=open]:border-link";

const panelClass =
  "z-50 rounded-lg border border-line bg-bg p-3 shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out";

type Value<Mode> = Mode extends "range" ? DateRange : Date;

/** Figma `Web / Date Picker`: a 36px trigger with a calendar icon that opens a calendar; Single or Range. */
@Component({
  selector: "button[liteDatePicker]",
  imports: [Calendar, Icon, PopoverPanel, Portal],
  host: {
    "[attr.placeholder]": "null",
    "[attr.aria-label]": "null",
    "data-slot": "date-picker",
    "[attr.aria-labelledby]": "ariaLabelledby() ? ariaLabelledby() + ' ' + valueId : undefined",
    "[attr.disabled]": "disabled() ? '' : null",
    "[class]": "classes()",
  },
  hostDirectives: [Popover, PopoverTrigger],
  template: `
    <svg [liteIcon]="calendarStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
    <!-- The name is the field name plus what is shown, so a spoken "click Due date" still matches. -->
    @if (ariaLabel() && !ariaLabelledby()) {
      <span class="sr-only">{{ ariaLabel() }}, </span>
    }
    <span [attr.id]="valueId" class="truncate">
      @if (label()) {
        {{ label() }}
      } @else {
        <span class="text-fg-muted">{{ placeholder() }}</span>
      }
    </span>

    <div *litePortal litePopoverPanel [sideOffset]="4" align="start" [class]="panelClass">
      <div liteCalendar [mode]="mode()" [value]="$any(value())" (valueChange)="onPick($event)"></div>
    </div>
  `,
})
export class DatePicker<Mode extends "single" | "range" = "single"> {
  protected readonly popover = inject(Popover);
  readonly mode = input<Mode>("single" as Mode);
  readonly value = model<Value<Mode> | undefined>(undefined);
  /** Shown when nothing is picked. */
  readonly placeholder = input.required<string>();
  /** Formats the picked value for the trigger; defaults to the reader's locale. */
  readonly format = input<(date: Date) => string>(defaultFormat);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Accessible name of the trigger. */
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  protected readonly valueId = uid();
  protected readonly label = computed(() => {
    const now = this.value();
    if (!now) return "";
    if (now instanceof Date) return this.format()(now);
    if (!now.from) return "";
    return now.to ? `${this.format()(now.from)} – ${this.format()(now.to)}` : this.format()(now.from);
  });
  protected onPick(next: Date | DateRange | undefined) {
    this.value.set(next as Value<Mode> | undefined);
    if (this.mode() === "single") this.popover.open.set(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(triggerClass, this.userClass()));
  protected readonly calendarStrokeIcon = calendarStrokeIcon;
  protected readonly panelClass = panelClass;
}
