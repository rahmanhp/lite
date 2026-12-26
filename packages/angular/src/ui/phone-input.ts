import { booleanAttribute, Component, computed, ElementRef, inject, input, linkedSignal, model, untracked, viewChild } from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf } from "@/lib/reactive";
import { countryNames, countryOfNumber, flagOf, getCountry } from "./countries";
import { CountryList } from "./country-picker";
import { fieldBox, type FieldSize, fieldSizes, fieldText, useCaret, useShown } from "./input-utils";
import { floatingPanel } from "./overlay-styles";
import { Popover, PopoverAnchor, PopoverPanel, PopoverTrigger } from "./popover";

const LABELS = { country: "Country code", placeholder: "Choose a country", search: "Search countries", empty: "No country found" };

/** How people in a country group the digits of a mobile number. Others get groups of 3, 3 and 4. */
const GROUPS: Record<string, number[]> = {
  AU: [3, 3, 3],
  BR: [2, 5, 4],
  CN: [3, 4, 4],
  DE: [3, 4, 4],
  DK: [2, 2, 2, 2],
  ES: [3, 3, 3],
  FR: [1, 2, 2, 2, 2],
  GB: [4, 6],
  HK: [4, 4],
  ID: [3, 4, 5],
  IN: [5, 5],
  IT: [3, 3, 4],
  JP: [2, 4, 4],
  KR: [2, 4, 4],
  MY: [2, 4, 4],
  NL: [1, 4, 4],
  NO: [3, 2, 3],
  NZ: [2, 3, 4],
  PL: [3, 3, 3],
  PT: [3, 3, 3],
  RU: [3, 3, 2, 2],
  SE: [2, 3, 2, 2],
  SG: [4, 4],
  TH: [2, 3, 4],
  TW: [3, 3, 3],
  VN: [3, 3, 3],
};

/** Longest number the phone network allows, with the calling code (E.164). */
const MAX_DIGITS = 15;

function format(country: string, digits: string) {
  const parts: string[] = [];
  let at = 0;
  for (const size of GROUPS[country] ?? [3, 3, 4]) {
    if (at >= digits.length) break;
    parts.push(digits.slice(at, at + size));
    at += size;
  }
  // Digits past the usual length stay readable: they join the last group.
  if (at < digits.length) parts[parts.length - 1] += digits.slice(at);
  return parts.join(" ");
}

// A number from outside can belong to another country than the one that was chosen here.
const dialOf = (code: string) => getCountry(code)?.dial ?? "";

/**
 * A phone number with a list of calling codes. The digits group themselves while people type, a pasted "+62 812…"
 * picks its country, and the value is always the full number. Check the number itself on the server.
 */
@Component({
  selector: "[litePhoneInput]",
  imports: [Attrs, CountryList, Icon, PopoverPanel, PopoverTrigger, Portal],
  host: { "data-slot": "phone-input", "[class]": "classes()" },
  hostDirectives: [Popover, PopoverAnchor],
  template: `
    <button
      litePopoverTrigger
      [disabled]="disabled()"
      class="flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-l-md border-r border-line pr-2 pl-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:text-fg-subtle data-[state=open]:bg-muted"
    >
      <span class="sr-only">{{ l().country }}, {{ countryNames(locale())(country()) }}</span>
      <span aria-hidden="true">{{ flagOf(country()) }}</span>
      <span class="tabular-nums">+{{ dial() }}</span>
      <svg [liteIcon]="chevronDownStrokeIcon" class="size-3.5 text-fg-muted"></svg>
    </button>
    <input
      #fieldRef
      type="tel"
      inputmode="tel"
      autocomplete="tel-national"
      [value]="format(country(), digits())"
      [attr.disabled]="disabled() ? '' : null"
      (input)="onInputInput($event)"
      [class]="cn(fieldText, 'px-3 tabular-nums')"
      [liteAttrs]="this"
    />
    @if (name()) {
      <input type="hidden" [attr.name]="name()" [value]="value()" />
    }

    <!-- After a choice people go on with the number, not with the button. -->
    <div
      *litePortal
      litePopoverPanel
      [aria-label]="l().country"
      align="start"
      [sideOffset]="4"
      [collisionPadding]="16"
      (closeAutoFocus)="onPopoverContentCloseAutoFocus($event)"
      [class]="cn(floatingPanel, 'w-(--radix-popover-trigger-width) min-w-72 overflow-hidden rounded-md')"
    >
      <lite-country-list
        [value]="country()"
        (pick)="onCountryListPick($event)"
        [countries]="countries()"
        [suggested]="suggested() ?? []"
        dial
        [locale]="locale()"
        [labels]="l()"
      ></lite-country-list>
    </div>
  `,
})
export class PhoneInput extends InnerAttrs {
  protected readonly popover = inject(Popover);
  readonly disabled = input(false, { transform: booleanAttribute });
  override readonly name = input<string>();
  /** The full number with its calling code and no spaces, such as "+628123456789". Empty when nothing is typed. */
  readonly value = model("");
  /** Country to start with while the number is empty. */
  readonly defaultCountry = input("US");
  /** Codes to offer. All of them by default. */
  readonly countries = input<string[]>();
  /** Codes to put first in the list. */
  readonly suggested = input<string[]>();
  /** Language of the country names. */
  readonly locale = input("en");
  readonly size = input<FieldSize>("md");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  // Only the first number decides: countries that share a calling code (+1, +358) stay as they were chosen.
  protected readonly chosen = linkedSignal(() => untracked(() => countryOfNumber(this.value())?.code ?? this.defaultCountry()));
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected readonly settle = useShown(this.field, () => format(this.country(), this.digits()));
  protected readonly caret = useCaret(this.field, (char) => /\d/.test(char));
  protected readonly country = computed(() =>
    this.value() && !this.value().startsWith(`+${dialOf(this.chosen())}`)
      ? (countryOfNumber(this.value())?.code ?? this.chosen())
      : this.chosen(),
  );
  protected readonly dial = computed(() => dialOf(this.country()));
  protected readonly digits = computed(() => this.value().replace(/\D/g, "").slice(this.dial().length));
  protected write(code: string, national: string) {
    const kept = national.slice(0, MAX_DIGITS - dialOf(code).length);
    this.value.set(kept ? `+${dialOf(code)}${kept}` : "");
  }
  protected onInputInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.settle();
    const before = text.slice(0, (event.target as HTMLInputElement).selectionStart ?? text.length).replace(/\D/g, "").length;
    if (text.trim().startsWith("+")) {
      const found = countryOfNumber(text);
      if (!found) return;
      const national = text.replace(/\D/g, "").slice(found.dial.length);
      this.chosen.set(found.code);
      this.write(found.code, national);
      this.caret(national.length);
      return;
    }
    let national = text.replace(/\D/g, "");
    // The 0 people dial inside their own country is not part of the full number (Italy keeps it).
    const zero = national.startsWith("0") && this.dial() !== "39";
    if (zero) national = national.replace(/^0+/, "");
    this.write(this.country(), national);
    this.caret(zero ? before - 1 : before);
  }
  protected onPopoverContentCloseAutoFocus(event: Event) {
    event.preventDefault();
    this.field()?.focus();
  }
  protected onCountryListPick(code: string) {
    this.chosen.set(code);
    this.write(code, this.digits());
    this.popover.open.set(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(fieldBox, fieldSizes[this.size()], this.userClass()));
  protected readonly countryNames = countryNames;
  protected readonly flagOf = flagOf;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly format = format;
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
  protected readonly floatingPanel = floatingPanel;
}
