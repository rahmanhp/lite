import { Component, computed, ElementRef, input, model, booleanAttribute, numberAttribute, signal, viewChild } from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { elementOf } from "@/lib/reactive";
import { fieldBox, type FieldSize, fieldSizes, fieldText, useCaret, useShown } from "./input-utils";

/** What `Intl` knows about writing money in this language. */
function describe(locale: string, currency: string, decimals?: number) {
  const format = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" });
  const parts = format.formatToParts(1234567.8);
  const find = (type: string) => parts.find((part) => part.type === type)?.value;
  return {
    symbol: find("currency") ?? currency,
    after: parts.findIndex((part) => part.type === "currency") > parts.findIndex((part) => part.type === "integer"),
    group: find("group") ?? "",
    // A currency with no decimals has no separator to read.
    point: find("decimal") ?? (new Intl.NumberFormat(locale).format(1.5).replace(/\d/g, "") || "."),
    decimals: decimals ?? format.resolvedOptions().maximumFractionDigits ?? 2,
  };
}

/**
 * An amount of money. The symbol and the separators follow the language, thousands group themselves while people
 * type, and the value is a plain number.
 */
@Component({
  selector: "[liteCurrencyInput]",
  imports: [Attrs],
  host: { "data-slot": "currency-input", "[class]": "classes()" },
  template: `
    @if (!style().after) {
      <span aria-hidden="true" [class]="cn('shrink-0 text-fg-muted', style().after ? 'pr-3' : 'pl-3')">{{ style().symbol }}</span>
    }
    <input
      #fieldRef
      type="text"
      [attr.inputmode]="style().decimals > 0 ? 'decimal' : 'numeric'"
      autocomplete="off"
      [value]="shown()"
      [attr.placeholder]="show(0)"
      [attr.disabled]="disabled() ? '' : null"
      (input)="onText($any($event.target).value, $any($event.target).selectionStart ?? $any($event.target).value.length)"
      (blur)="onInputBlur($event)"
      [class]="cn(fieldText, 'tabular-nums', style().after ? 'pr-2 pl-3 text-right' : 'pr-3 pl-2')"
      [liteAttrs]="this"
    />
    @if (style().after) {
      <span aria-hidden="true" [class]="cn('shrink-0 text-fg-muted', style().after ? 'pr-3' : 'pl-3')">{{ style().symbol }}</span>
    }
    @if (name()) {
      <input type="hidden" [attr.name]="name()" [value]="value() ?? ''" />
    }
  `,
})
export class CurrencyInput extends InnerAttrs {
  override readonly name = input<string>();
  readonly value = model<number | null>(null);
  /** Three-letter code, such as "IDR". */
  readonly currency = input.required<string>();
  /** Decides the separators and where the symbol goes: "id-ID" writes "Rp 1.250.000". */
  readonly locale = input("en-US");
  /** Digits after the separator. By default what the currency uses. */
  readonly decimals = input<number>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(Infinity, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("md");
  protected readonly draft = signal<string | null>(null);
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected readonly style = computed(() => describe(this.locale(), this.currency(), this.decimals()));
  protected readonly caret = useCaret(
    this.field,
    (char) => /[\d-]/.test(char) || (char === this.style().point && this.style().decimals > 0),
  );
  protected show(amount: number, places = this.style().decimals) {
    return new Intl.NumberFormat(this.locale(), { minimumFractionDigits: places, maximumFractionDigits: places }).format(amount);
  }
  protected readonly shown = () => this.draft() ?? (this.value() === null ? "" : this.show(this.value()!));
  protected readonly settle = useShown(this.field, this.shown);
  protected onText(text: string, at: number) {
    this.settle();
    const negative = this.min() < 0 && text.trim().startsWith("-");
    // Read the text by the language's own separator; the other one is only grouping.
    const clean = (part: string) =>
      Array.from(part)
        .filter((char) => /\d/.test(char) || (char === this.style().point && this.style().decimals > 0))
        .join("");
    const [whole = "", ...rest] = clean(text).split(this.style().point);
    const integer = whole.replace(/^0+(?=\d)/, "").slice(0, 15);
    const fraction = rest.length > 0 ? rest.join("").slice(0, this.style().decimals) : null;
    if (integer === "" && fraction === null) {
      this.draft.set(negative ? "-" : "");
      this.value.set(null);
      return;
    }
    const amount = Number(`${integer || 0}.${fraction || 0}`) * (negative ? -1 : 1);
    const grouped = new Intl.NumberFormat(this.locale()).format(Number(integer || 0));
    this.draft.set(`${negative ? "-" : ""}${grouped}${fraction === null ? "" : this.style().point + fraction}`);
    this.value.set(amount);
    const before = clean(text.slice(0, at));
    this.caret(before.replace(/^0+(?=\d)/, "").length + (negative ? 1 : 0));
  }
  protected onInputBlur(event: FocusEvent) {
    this.draft.set(null);
    if (this.value() === null) return;
    const kept = Math.min(this.max(), Math.max(this.min(), this.value()!));
    if (kept !== this.value()) this.value.set(kept);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(fieldBox, fieldSizes[this.size()], this.userClass()));
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
}
