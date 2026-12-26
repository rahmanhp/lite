import { booleanAttribute, Component, computed, input, model, signal } from "@angular/core";
import { checkStrokeIcon, circleStrokeIcon, eyeSlashStrokeIcon, eyeStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText } from "./input-utils";

const LABELS = {
  show: "Show password",
  hide: "Hide password",
  capsLock: "Caps Lock is on",
  strength: "Password strength",
  levels: ["Too weak", "Weak", "Good", "Strong"],
  met: "Met",
  notMet: "Not met",
};

export type PasswordRule = {
  label: string;
  /** A regular expression the password has to match, such as `"[0-9]"` or `".{8,}"`. */
  pattern: string;
};

const TONES = ["bg-danger-solid", "bg-warning", "bg-primary", "bg-success"];

/** A password field with a button to show the text, a Caps Lock note, and rules with a strength bar when you set them. */
@Component({
  selector: "[litePasswordInput]",
  imports: [Attrs, Icon],
  host: { "data-slot": "password-input", "[class]": "classes()" },
  template: `
    <div [class]="cn(fieldBox, fieldSizes[size()])">
      <input
        [value]="value()"
        (input)="value.set($any($event.target).value)"
        [attr.type]="shown() ? 'text' : 'password'"
        [attr.autocomplete]="autocomplete() ?? (rules() ? 'new-password' : 'current-password')"
        autocapitalize="none"
        autocorrect="off"
        [attr.spellcheck]="false"
        (keyup)="onInputKeyup($event)"
        (blur)="onInputBlur($event)"
        [attr.aria-describedby]="[ariaDescribedby(), rules() && idNow + '-rules'].filter(Boolean).join(' ') || undefined"
        [class]="cn(fieldText, 'pl-3')"
        [attr.disabled]="disabled() ? '' : null"
        [liteAttrs]="this"
      />
      <button
        type="button"
        [attr.aria-label]="shown() ? l().hide : l().show"
        [attr.disabled]="disabled() ? '' : null"
        (click)="shown.set(!shown())"
        [class]="cn(fieldAction, 'mx-1.5')"
      >
        @if (shown()) {
          <svg [liteIcon]="eyeSlashStrokeIcon"></svg>
        } @else {
          <svg [liteIcon]="eyeStrokeIcon"></svg>
        }
      </button>
    </div>
    <p role="status" class="text-caption text-warning empty:hidden">{{ caps() ? l().capsLock : "" }}</p>
    @if (rules()) {
      <div class="flex items-center gap-3">
        <div
          role="meter"
          [attr.aria-label]="l().strength"
          aria-valuemin="0"
          aria-valuemax="4"
          [attr.aria-valuenow]="bars()"
          [attr.aria-valuetext]="bars() ? l().levels[bars() - 1] : undefined"
          class="flex flex-1 gap-1"
        >
          @for (bar of [1, 2, 3, 4]; track bar) {
            <span class="h-1 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                [class]="
                  cn(
                    'block h-full origin-left rounded-full transition duration-(--duration-slower)',
                    bar <= bars() ? 'scale-x-100' : 'scale-x-0',
                    TONES[Math.max(bars(), 1) - 1]
                  )
                "
              ></span>
            </span>
          }
        </div>
        @if (bars() > 0) {
          <span aria-hidden="true" class="text-caption text-fg-muted">{{ l().levels[bars() - 1] }}</span>
        }
      </div>
      <ul [attr.id]="idNow + '-rules'" role="list" class="flex flex-col gap-1">
        @for (rule of rules(); track rule.label; let i = $index) {
          <li [class]="cn('flex items-center gap-1.5 text-caption transition-colors', met()[i] ? 'text-fg' : 'text-fg-muted')">
            @if (met()[i]) {
              <svg [liteIcon]="checkStrokeIcon" class="size-3.5 shrink-0 animate-spring-in text-success"></svg>
            } @else {
              <svg [liteIcon]="circleStrokeIcon" class="size-3.5 shrink-0"></svg>
            }
            &ngsp;{{ rule.label }}&ngsp;<span class="sr-only">, {{ met()[i] ? l().met : l().notMet }}</span>
          </li>
        }
      </ul>
    }
  `,
})
export class PasswordInput extends InnerAttrs {
  override readonly ariaDescribedby = input<string | null>(undefined, { alias: "aria-describedby" });
  override readonly autocomplete = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly value = model("");
  readonly size = input<FieldSize>("md");
  /** For a new password: what it needs, as a list that ticks off while people type, with a strength bar. */
  readonly rules = input<PasswordRule[]>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly idNow = uid();
  protected readonly shown = signal(false);
  protected readonly caps = signal(false);
  protected readonly met = computed(() => (this.rules() ?? []).map((rule) => new RegExp(rule.pattern, "u").test(this.value())));
  protected readonly count = computed(() => this.met().filter(Boolean).length);
  // 0 to 4 bars: none while empty, all of them only when every rule is met.
  protected readonly bars = computed(() => {
    const rules = this.rules();
    return this.value() === "" || !rules ? 0 : Math.max(1, Math.floor((this.count() / rules.length) * 4));
  });
  protected onInputKeyup(event: KeyboardEvent) {
    this.caps.set(event.getModifierState?.("CapsLock") ?? false);
  }
  protected onInputBlur(event: FocusEvent) {
    this.caps.set(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-2", this.userClass()));
  protected readonly cn = cn;
  protected readonly fieldBox = fieldBox;
  protected readonly fieldSizes = fieldSizes;
  protected readonly Boolean = Boolean;
  protected readonly fieldText = fieldText;
  protected readonly fieldAction = fieldAction;
  protected readonly eyeSlashStrokeIcon = eyeSlashStrokeIcon;
  protected readonly eyeStrokeIcon = eyeStrokeIcon;
  protected readonly TONES = TONES;
  protected readonly Math = Math;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly circleStrokeIcon = circleStrokeIcon;
}
