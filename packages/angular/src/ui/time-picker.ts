import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { clockStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf, hostElement, uid, watch } from "@/lib/reactive";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, useShown } from "./input-utils";
import { floatingPanel } from "./overlay-styles";
import { Popover, PopoverAnchor, PopoverPanel, PopoverTrigger } from "./popover";

const LABELS = { hour: "Hour", minute: "Minute", period: "AM or PM", am: "AM", pm: "PM", open: "Choose a time" };

type Parts = { hour: number | null; minute: number | null };

const parse = (value: string): Parts => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  return match ? { hour: Number(match[1]) % 24, minute: Number(match[2]) % 60 } : { hour: null, minute: null };
};

const two = (n: number) => String(n).padStart(2, "0");

const textOf = ({ hour, minute }: Parts) => (hour === null || minute === null ? "" : `${two(hour)}:${two(minute)}`);

/** One scrolling column of the panel. Tab reaches it once; the arrow keys choose. */
@Component({
  selector: "[liteTimePickerColumn]",
  host: {
    role: "listbox",
    "[attr.tabindex]": "tabindex() ?? 0",
    "[attr.aria-label]": "ariaLabel() ?? label()",
    "[attr.aria-activedescendant]": "at() < 0 ? undefined : id + '-' + at()",
    "(keydown)": "onUlKeydown($event)",
    class: "relative h-48 w-14 overflow-y-auto overscroll-contain rounded-sm p-1 [scrollbar-width:none] focus-visible:-outline-offset-2",
  },
  template: `
    @for (option of options(); track option.value; let i = $index) {
      <li
        [attr.id]="id + '-' + i"
        role="option"
        [attr.aria-selected]="i === at()"
        (click)="pick.emit(option.value)"
        [class]="
          cn(
            'flex h-8 cursor-pointer items-center justify-center rounded-sm text-small tabular-nums transition-colors select-none',
            i === at() ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-muted'
          )
        "
      >
        {{ option.text }}
      </li>
    }
  `,
})
class Column {
  readonly label = input.required<string>();
  readonly options = input.required<{ value: number; text: string }[]>();
  readonly value = input.required<number | null>();
  readonly pick = output<number>();
  protected readonly id = uid();
  private readonly list = hostElement<HTMLUListElement>();
  protected readonly at = computed(() => this.options().findIndex((option) => option.value === this.value()));
  protected onUlKeydown(event: KeyboardEvent) {
    const last = this.options().length - 1;
    const next = { ArrowDown: this.at() < last ? this.at() + 1 : 0, ArrowUp: this.at() > 0 ? this.at() - 1 : last, Home: 0, End: last }[
      event.key
    ];
    if (next === undefined) return;
    event.preventDefault();
    this.pick.emit(this.options()[next].value);
  }
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly cn = cn;
  constructor() {
    afterRenderEffect(() => {
      const el = this.list;
      const row = el?.children[this.at()] as HTMLElement | undefined;
      // Only the column scrolls, never the page behind it.
      if (el && row) el.scrollTop = row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
    });
  }
}

/** Two digits that act like one key press: focus selects them and typing replaces them. */
@Directive({
  selector: "input[liteTimePickerSegment]",
  host: {
    "[attr.id]": "id()",
    role: "spinbutton",
    type: "text",
    inputmode: "numeric",
    autocomplete: "off",
    "[attr.aria-label]": "ariaLabel() ?? label()",
    "[attr.aria-valuenow]": "current() ?? undefined",
    "[attr.aria-valuemin]": "min()",
    "[attr.aria-valuemax]": "max()",
    "[attr.aria-invalid]": "invalid()",
    "[attr.aria-describedby]": "ariaDescribedby() ?? describedBy()",
    placeholder: "--",
    "[attr.disabled]": "disabled() ? '' : null",
    "[value]": "shown()",
    "(input)": "onType($any($event.target).value)",
    "(keydown)": "onKeyDown($event)",
    "(focus)": "$any($event.target).select()",
    "(blur)": "first.set(null)",
    class:
      "w-[2.5ch] rounded-sm bg-transparent py-0.5 text-center tabular-nums outline-none selection:bg-primary-subtle selection:text-link placeholder:text-fg-subtle focus-visible:bg-primary-subtle focus-visible:text-link disabled:cursor-not-allowed disabled:text-fg-subtle",
  },
})
class Segment {
  readonly id = input<string>();
  readonly label = input.required<string>();
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  readonly value = input.required<number | null>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input<boolean | "true" | "false" | undefined>(undefined);
  readonly describedBy = input<string>();
  readonly changed = output<number | null>();
  readonly step = output<1 | -1>();
  readonly before = output<void>();
  readonly after = output<void>();
  private readonly input = hostElement<HTMLInputElement>();
  // The first digit while a second one can still follow ("1" could become 12).
  protected readonly first = signal<string | null>(null);
  // What was typed counts at once, also before the parent has passed it back.
  protected readonly current = linkedSignal(this.value);
  protected readonly shown = () => {
    const value = this.current();
    return this.first() ?? (value === null ? "" : two(value));
  };
  protected readonly settle = useShown(signal(this.input), this.shown);
  private report(value: number | null) {
    this.current.set(value);
    this.changed.emit(value);
  }
  protected onType(raw: string) {
    this.settle();
    const digits = raw.replace(/\D/g, "").slice(-2);
    if (digits === "") {
      this.first.set(null);
      this.report(null);
      return;
    }
    const number = Number(digits);
    const fits = number >= this.min() && number <= this.max();
    if (digits.length === 1 && number * 10 <= this.max()) {
      this.first.set(digits);
      if (fits) this.report(number);
      return;
    }
    this.first.set(null);
    this.report(fits ? number : Math.max(this.min(), Number(digits.slice(-1))));
    this.after.emit();
  }
  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowUp") this.step.emit(1);
    else if (event.key === "ArrowDown") this.step.emit(-1);
    else if (event.key === "ArrowLeft") this.before.emit();
    else if (event.key === "ArrowRight" || event.key === ":") this.after.emit();
    else if (event.key === "Backspace" && this.current() === null && this.first() === null) this.before.emit();
    else return;
    this.first.set(null);
    event.preventDefault();
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaDescribedby = input<string>(undefined, { alias: "aria-describedby" });
}

/**
 * A time to type or to choose. Hour, minute and AM or PM are parts of one field: typing moves on to the next part, the
 * up and down arrows change it, and the clock opens columns to choose from.
 */
@Component({
  selector: "[liteTimePicker]",
  imports: [Column, Icon, PopoverPanel, PopoverTrigger, Portal, Segment],
  host: {
    "[attr.id]": "null",
    "[attr.name]": "null",
    "[attr.aria-describedby]": "null",
    "[attr.aria-invalid]": "null",
    role: "group",
    "data-slot": "time-picker",
    "[attr.aria-label]": "ariaLabel()",
    "[attr.aria-labelledby]": "ariaLabelledby()",
    "(mousedown)": "onDivMousedown($event)",
    "[class]": "classes()",
  },
  hostDirectives: [Popover, PopoverAnchor],
  template: `
    <input
      liteTimePickerSegment
      #hourFieldRef
      [id]="id()"
      [label]="l().hour"
      [min]="hour12() ? 1 : 0"
      [max]="hour12() ? 12 : 23"
      [value]="shownHour()"
      [disabled]="disabled()"
      [invalid]="ariaInvalid()"
      [describedBy]="ariaDescribedby()"
      (changed)="change({ ...parts(), hour: $event === null ? null : toHour($event) })"
      (step)="stepBy('hour', $event)"
      (after)="minuteField()?.focus()"
    />
    <span aria-hidden="true" class="text-fg-muted">:</span>
    <input
      liteTimePickerSegment
      #minuteFieldRef
      [label]="l().minute"
      [min]="0"
      [max]="59"
      [value]="parts().minute"
      [disabled]="disabled()"
      [invalid]="ariaInvalid()"
      [describedBy]="ariaDescribedby()"
      (changed)="change({ ...parts(), minute: $event })"
      (step)="stepBy('minute', $event)"
      (before)="hourField()?.focus()"
      (after)="periodField()?.focus()"
    />
    @if (hour12()) {
      <button
        #periodFieldRef
        type="button"
        [attr.disabled]="disabled() ? '' : null"
        (click)="setPeriod(!afternoon())"
        (keydown)="onButtonKeydown($event)"
        class="cursor-pointer rounded-sm px-1 py-0.5 transition-colors hover:bg-muted focus-visible:bg-primary-subtle focus-visible:text-link focus-visible:outline-none disabled:pointer-events-none disabled:text-fg-subtle"
      >
        <span class="sr-only">{{ l().period }}, </span>{{ afternoon() ? l().pm : l().am }}
      </button>
    }
    <button litePopoverTrigger [aria-label]="l().open" [disabled]="disabled()" [class]="cn(fieldAction, 'ml-auto')">
      <svg [liteIcon]="clockStrokeIcon"></svg>
    </button>
    @if (name()) {
      <input type="hidden" [attr.name]="name()" [value]="textOf(parts())" />
    }

    <div
      *litePortal
      litePopoverPanel
      [aria-label]="l().open"
      align="start"
      [sideOffset]="4"
      [collisionPadding]="16"
      [class]="cn(floatingPanel, 'flex divide-x divide-line rounded-md p-1')"
    >
      <ul
        liteTimePickerColumn
        [label]="l().hour"
        [options]="hours().map((n) => ({ value: n, text: hour12() ? String(n) : two(n) }))"
        [value]="shownHour()"
        (pick)="change({ hour: toHour($event), minute: parts().minute ?? 0 })"
      ></ul>
      <ul
        liteTimePickerColumn
        [label]="l().minute"
        [options]="Array.from({ length: Math.ceil(60 / step()) }, (_, i) => ({ value: i * step(), text: two(i * step()) }))"
        [value]="parts().minute"
        (pick)="change({ hour: parts().hour ?? toHour(9), minute: $event })"
      ></ul>
      @if (hour12()) {
        <ul
          liteTimePickerColumn
          [label]="l().period"
          [options]="[
            { value: 0, text: l().am },
            { value: 1, text: l().pm },
          ]"
          [value]="Number(afternoon())"
          (pick)="setPeriod($event === 1)"
        ></ul>
      }
    </div>
  `,
})
export class TimePicker {
  protected readonly popover = inject(Popover);
  /** 24-hour time, such as "14:30". Empty until hour and minute are both filled in. */
  readonly value = model<string>();
  /** 12-hour clock with AM and PM, or 24-hour. The value is 24-hour either way. */
  readonly hour12 = input(true, { transform: booleanAttribute });
  /** Minutes between two options in the panel. People can type any minute. */
  readonly step = input(5, { transform: numberAttribute });
  readonly size = input<FieldSize>("md");
  /** Id of the hour field, for a Label with `for`. */
  readonly id = input<string>();
  readonly name = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedby = input<string>(undefined, { alias: "aria-describedby" });
  readonly ariaInvalid = input<boolean | "true" | "false" | undefined>(undefined, { alias: "aria-invalid" });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly parts = linkedSignal<string | undefined, Parts>({
    source: this.value,
    // The parent set another time.
    computation: (value, before) => (before && (value === undefined || value === textOf(before.value)) ? before.value : parse(value ?? "")),
  });
  protected readonly afternoon = linkedSignal<Parts, boolean>({
    source: this.parts,
    computation: ({ hour }, before) => (hour === null ? (before?.value ?? false) : hour >= 12),
  });
  private readonly hourFieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("hourFieldRef", { read: ElementRef });
  protected readonly hourField = elementOf(this.hourFieldRef);
  private readonly minuteFieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("minuteFieldRef", { read: ElementRef });
  protected readonly minuteField = elementOf(this.minuteFieldRef);
  private readonly periodFieldRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("periodFieldRef", { read: ElementRef });
  protected readonly periodField = elementOf(this.periodFieldRef);
  protected change(next: Parts) {
    const before = textOf(this.parts());
    this.parts.set(next);
    if (next.hour !== null) this.afternoon.set(next.hour >= 12);
    if (textOf(next) !== before) this.value.set(textOf(next));
  }
  protected setPeriod(pm: boolean) {
    this.afternoon.set(pm);
    const { hour } = this.parts();
    if (hour !== null) this.change({ ...this.parts(), hour: (hour % 12) + (pm ? 12 : 0) });
  }
  /** From the hour on screen (1 to 12, or 0 to 23) to the 24-hour one. */
  protected toHour(shown: number) {
    return this.hour12() ? (shown % 12) + (this.afternoon() ? 12 : 0) : shown;
  }
  protected readonly shownHour = computed(() => {
    const { hour } = this.parts();
    return hour !== null && this.hour12() ? hour % 12 || 12 : hour;
  });
  protected stepBy(kind: "hour" | "minute", by: number) {
    const now = this.parts()[kind];
    const count = kind === "hour" ? 24 : 60;
    this.change({ ...this.parts(), [kind]: now === null ? (kind === "hour" ? 9 : 0) : (now + by + count) % count });
  }
  protected readonly hours = computed(() =>
    this.hour12() ? [12, ...Array.from({ length: 11 }, (_, i) => i + 1)] : Array.from({ length: 24 }, (_, i) => i),
  );
  protected onDivMousedown(event: MouseEvent) {
    if (event.target !== (event.currentTarget as HTMLDivElement) || this.disabled()) return;
    event.preventDefault();
    this.hourField()?.focus();
  }
  protected onButtonKeydown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (key === "a" || key === "p") this.setPeriod(key === "p");
    else if (key === "arrowup" || key === "arrowdown") this.setPeriod(!this.afternoon());
    else if (key === "arrowleft" || key === "backspace") this.minuteField()?.focus();
    else return;
    event.preventDefault();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(fieldBox, fieldSizes[this.size()], "w-40 cursor-text gap-0.5 pr-1.5 pl-2.5", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly fieldAction = fieldAction;
  protected readonly clockStrokeIcon = clockStrokeIcon;
  protected readonly textOf = textOf;
  protected readonly floatingPanel = floatingPanel;
  protected readonly String = String;
  protected readonly two = two;
  protected readonly Array = Array;
  protected readonly Math = Math;
  protected readonly Number = Number;
}
