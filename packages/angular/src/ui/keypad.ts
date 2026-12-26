import { booleanAttribute, Component, computed, input, model, output } from "@angular/core";
import { backspaceStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { range, uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { fill } from "./input-utils";

const LABELS = { keypad: "Keypad", delete: "Delete", entered: "{count} of {length} digits entered", point: "Decimal point" };

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const key =
  "flex h-14 cursor-pointer touch-manipulation items-center justify-center rounded-full text-h3 font-regular text-fg tabular-nums transition select-none hover:bg-muted active:scale-95 active:bg-line disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6";

/** Big number keys for a PIN or an amount, on a phone, a kiosk or a till. The keys of a real keyboard work as well. */
@Component({
  selector: "[liteKeypad]",
  imports: [Icon, Render],
  host: {
    role: "group",
    "data-slot": "keypad",
    "[attr.aria-label]": "ariaLabel() ?? l().keypad",
    "(keydown)": "onDivKeydown($event)",
    "[class]": "classes()",
  },
  template: `
    @if (length(); as length) {
      <div [class]="cn('flex h-4 items-center justify-center gap-3.5', invalid() && 'animate-shake')">
        <span [attr.id]="id + '-status'" role="status" class="sr-only">{{ fill(l().entered, { count: value().length, length }) }}</span>
        @for (_ of range(length); track $index; let i = $index) {
          <span
            aria-hidden="true"
            [class]="
              cn(
                'size-3 rounded-full border transition duration-(--duration-spring-snappy) ease-spring-snappy',
                invalid() ? 'border-danger' : i < value().length ? 'border-primary' : 'border-line-strong',
                i < value().length && (invalid() ? 'scale-110 bg-danger' : 'scale-110 bg-primary')
              )
            "
          ></span>
        }
      </div>
    }
    <div class="grid grid-cols-3 gap-x-4 gap-y-2">
      @for (digit of KEYS; track digit) {
        <button type="button" [attr.disabled]="disabled() ? '' : null" (click)="add(digit)" [class]="key">{{ digit }}</button>
      }
      @if (decimal()) {
        <button type="button" [attr.aria-label]="l().point" [attr.disabled]="disabled() ? '' : null" (click)="add('.')" [class]="key">
          .
        </button>
      } @else {
        <span class="flex items-center justify-center">
          <ng-container *liteRender="extraKey(); let text">{{ text }}</ng-container>
        </span>
      }
      <button type="button" [attr.disabled]="disabled() ? '' : null" (click)="add('0')" [class]="key">0</button>
      <button
        type="button"
        [attr.aria-label]="l().delete"
        [attr.disabled]="disabled() || value() === '' ? '' : null"
        (click)="remove()"
        [class]="key"
      >
        <svg [liteIcon]="backspaceStrokeIcon"></svg>
      </button>
    </div>
  `,
})
export class Keypad {
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly value = model("");
  /** Digits in a code. Shows a dot for each one and stops there. Without it, any number can be typed. */
  readonly length = input<number>();
  /** The code was wrong: the dots turn red and shake. Empty the value to try again. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Adds a decimal point in the free corner, for amounts. */
  readonly decimal = input(false, { transform: booleanAttribute });
  /** Your own key in the free corner, such as a fingerprint button. */
  readonly extraKey = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called when the last digit of a code is in. */
  readonly complete = output<string>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected add(key: string) {
    const length = this.length();
    if (this.disabled() || (length !== undefined && this.value().length >= length)) return;
    if (key === "." && (this.value() === "" || this.value().includes("."))) return;
    // An amount has no zeros in front; a code can.
    const next = length === undefined && this.value() === "0" && key !== "." ? key : this.value() + key;
    this.value.set(next);
    if (length !== undefined && next.length === length) this.complete.emit(next);
  }
  protected remove() {
    if (!this.disabled() && this.value() !== "") this.value.set(this.value().slice(0, -1));
  }
  protected onDivKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^\d$/.test(event.key)) this.add(event.key);
    else if (this.decimal() && (event.key === "." || event.key === ",")) this.add(".");
    else if (event.key === "Backspace") this.remove();
    else return;
    event.preventDefault();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-64 max-w-full flex-col gap-5", this.userClass()));
  protected readonly cn = cn;
  protected readonly fill = fill;
  protected readonly range = range;
  protected readonly KEYS = KEYS;
  protected readonly key = key;
  protected readonly backspaceStrokeIcon = backspaceStrokeIcon;
}
