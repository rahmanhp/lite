import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";
import { elementOf, tick } from "@/lib/reactive";

/** The real field lies over the slots, without a look of its own: paste, autofill and the keys of the phone all work. */
const FIELD =
  "position:absolute;inset:0;width:100%;height:100%;display:flex;text-align:left;opacity:1;color:transparent;pointer-events:all;background:transparent;caret-color:transparent;border:0 solid transparent;outline:0 solid transparent;box-shadow:none;line-height:1;letter-spacing:-.5em;font-size:var(--root-height, 16px);font-family:monospace;font-variant-numeric:tabular-nums";

/** Figma `Web / Input OTP`: one field split into 40×44 slots (H5 digits); Empty, Filled, Error (`aria-invalid`). */
@Component({
  selector: "[liteInputOTP]",
  imports: [Attrs],
  host: {
    translate: "no",
    style: "position:relative;cursor:text;user-select:none;-webkit-user-select:none;pointer-events:none",
    "[class]": "classes()",
  },
  template: `
    <ng-content />
    <div style="position:absolute;inset:0;pointer-events:none">
      <input
        #field
        data-slot="input-otp"
        autocomplete="one-time-code"
        inputmode="numeric"
        [attr.maxlength]="length()"
        spellcheck="false"
        [value]="value()"
        [attr.disabled]="isDisabled() ? '' : null"
        [liteAttrs]="this"
        (input)="onInput()"
        (focus)="onFocus()"
        (blur)="focused.set(false)"
        (paste)="onPaste($event)"
        [class]="fieldClass()"
        [style]="FIELD"
      />
    </div>
  `,
})
export class InputOTP extends InnerAttrs {
  readonly value = model("");
  /** How many digits the code has. */
  readonly length = input.required({ alias: "maxlength", transform: numberAttribute });
  /** What people can type, as a regular expression, such as `^\\d*$` for digits only. */
  readonly pattern = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Every slot is filled in. */
  readonly complete = output<string>();
  /** Classes of the box around the slots; `class` is for the field. */
  readonly containerClass = input("");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("group/otp flex items-center gap-2 has-[:disabled]:opacity-50", this.containerClass()));
  protected readonly fieldClass = computed(() => cn("disabled:cursor-not-allowed", this.userClass()));
  protected readonly isDisabled = formControl(this.value, this.disabled);
  protected readonly FIELD = FIELD;
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("field", { read: ElementRef });
  private readonly field = elementOf(this.fieldRef);
  protected readonly focused = signal(false);
  private readonly selection = signal<[number, number]>([0, 0]);

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const onSelect = () => this.follow();
      document.addEventListener("selectionchange", onSelect, true);
      destroyRef.onDestroy(() => document.removeEventListener("selectionchange", onSelect, true));
    });
  }

  slot(index: number) {
    const [start, end] = this.selection();
    const active = this.focused() && (start === end ? index === start : index >= start && index < end);
    const char = this.value()[index] ?? null;
    return { char, active, caret: active && char === null };
  }

  /** One slot is always chosen, so that the next key replaces it. */
  private follow() {
    const field = this.field();
    if (!field || document.activeElement !== field) return;
    const [start, end] = [field.selectionStart ?? 0, field.selectionEnd ?? 0];
    const { length } = field.value;
    if (length > 0 && start === end) {
      const at = start >= this.length() ? this.length() - 1 : start;
      if (at < length) field.setSelectionRange(at, at + 1);
    }
    this.selection.set([field.selectionStart ?? 0, field.selectionEnd ?? 0]);
  }
  protected onFocus() {
    this.focused.set(true);
    const field = this.field();
    const at = Math.min(field?.value.length ?? 0, this.length() - 1);
    field?.setSelectionRange(at, field.value.length);
    this.follow();
  }
  protected onInput() {
    const field = this.field();
    if (field) this.change(field.value);
  }
  protected onPaste(event: ClipboardEvent) {
    const field = this.field();
    const text = event.clipboardData?.getData("text/plain").trim().replace(/[\s-]/g, "");
    if (!field || !text) return;
    event.preventDefault();
    const [start, end] = [field.selectionStart ?? 0, field.selectionEnd ?? 0];
    this.change(field.value.slice(0, start) + text + field.value.slice(end));
    void tick().then(() => {
      const at = Math.min(this.value().length, this.length() - 1);
      field.setSelectionRange(at, this.value().length);
      this.follow();
    });
  }
  private change(text: string) {
    const field = this.field();
    const next = text.slice(0, this.length());
    const pattern = this.pattern();
    if (next && pattern && !new RegExp(pattern).test(next)) {
      if (field) field.value = this.value();
      return;
    }
    const before = this.value();
    this.value.set(next);
    void tick().then(() => this.follow());
    if (before.length < this.length() && next.length === this.length()) this.complete.emit(next);
  }
}

@Directive({ selector: "[liteInputOTPGroup]", host: { "data-slot": "input-otp-group", "[class]": "classes()" } })
export class InputOTPGroup {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex items-center gap-2", this.userClass()));
}

@Component({
  selector: "[liteInputOTPSeparator]",
  host: { "data-slot": "input-otp-separator", role: "separator" },
  template: `<span class="block h-0.5 w-2 rounded-full bg-line-strong"></span>`,
})
export class InputOTPSeparator {}

@Component({
  selector: "[liteInputOTPSlot]",
  host: { "data-slot": "input-otp-slot", "[attr.data-active]": "slot().active || null", "[class]": "classes()" },
  template: `{{ slot().char }}
    @if (slot().caret) {
      <span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span class="h-5 w-px animate-pulse bg-fg"></span>
      </span>
    }`,
})
export class InputOTPSlot {
  private readonly root = inject(InputOTP);
  readonly index = input.required({ transform: numberAttribute });
  protected readonly slot = computed(() => this.root.slot(this.index()));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative flex h-11 w-10 items-center justify-center rounded-md border border-line bg-bg text-h5 text-fg transition-colors group-has-[[aria-invalid=true]]/otp:border-danger data-[active]:border-link data-[active]:ring-1 data-[active]:ring-link",
      this.userClass(),
    ),
  );
}
