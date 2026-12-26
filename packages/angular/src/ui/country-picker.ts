import { booleanAttribute, Component, computed, ElementRef, inject, input, model, output, signal, viewChild } from "@angular/core";
import { caretUpDownStrokeIcon, checkStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf, uid } from "@/lib/reactive";
import { COUNTRIES, type Country, countryNames, flagOf } from "./countries";
import { type FieldSize, fieldSizes, fieldText, useActiveOption } from "./input-utils";
import { floatingPanel, menuItem } from "./overlay-styles";
import { Popover, PopoverPanel, PopoverTrigger } from "./popover";

const LABELS = { placeholder: "Choose a country", search: "Search countries", empty: "No country found" };

const NONE: string[] = [];

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The search field and the list inside the panel. Shared by Country Picker and Phone Input. */
@Component({
  selector: "lite-country-list",
  imports: [Icon],
  host: { style: "display: contents" },
  template: `
    <div class="flex h-10 items-center gap-2 border-b border-line px-3 text-small">
      <svg [liteIcon]="magnifyingStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
      <input
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        [attr.aria-controls]="id + '-list'"
        [attr.aria-activedescendant]="activeOption.active() < 0 ? undefined : id + '-' + rows()[activeOption.active()].code"
        [attr.aria-label]="labels().search"
        [attr.placeholder]="labels().search"
        autocomplete="off"
        [value]="query()"
        (input)="onInputInput($event)"
        (keydown)="activeOption.onKeyDown($event)"
        [class]="fieldText"
      />
    </div>
    <ul
      #listRef
      [attr.id]="id + '-list'"
      role="listbox"
      [attr.aria-label]="labels().search"
      class="max-h-60 overflow-y-auto overscroll-contain p-1"
    >
      @for (row of rows(); track row.code; let i = $index) {
        <li
          [attr.id]="id + '-' + row.code"
          role="option"
          [attr.aria-selected]="row.code === value()"
          [attr.data-highlighted]="i === activeOption.active() ? '' : undefined"
          (pointermove)="i !== activeOption.active() ? activeOption.setActive(i) : null"
          (click)="pick.emit(row.code)"
          [class]="
            cn(
              menuItem,
              i === first().length - 1 &&
                rows().length > first().length &&
                'mb-2.25 after:absolute after:inset-x-0 after:-bottom-1.25 after:h-px after:bg-line'
            )
          "
        >
          <span aria-hidden="true" class="w-5 shrink-0 text-center">{{ flagOf(row.code) }}</span>
          <span class="min-w-0 flex-1 truncate">{{ row.name }}</span>
          @if (dial()) {
            <span class="text-fg-muted tabular-nums">+{{ row.dial }}</span>
          }
          @if (row.code === value()) {
            <svg [liteIcon]="checkStrokeIcon" class="text-fg!"></svg>
          }
        </li>
      }
    </ul>
    <p role="status" class="px-3 pb-6 text-center text-small text-fg-muted empty:hidden">{{ rows().length === 0 ? labels().empty : "" }}</p>
  `,
})
export class CountryList {
  readonly value = input<string>();
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  readonly countries = input<string[]>();
  /** Codes to put first, such as the countries most of your customers live in. */
  readonly suggested = input<string[]>(NONE);
  /** Shows the calling codes, and finds a country by them. */
  readonly dial = input(false, { transform: booleanAttribute });
  readonly locale = input.required<string>();
  readonly labels = input.required<typeof LABELS>();
  readonly pick = output<string>();
  protected readonly id = uid();
  private readonly listRef = viewChild<unknown, ElementRef<HTMLUListElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  protected readonly query = signal("");
  protected readonly all = computed(() => {
    const countries = this.countries();
    const nameOf = countryNames(this.locale());
    const rows = COUNTRIES.filter(({ code }) => !countries || countries.includes(code)).map((country) => ({
      ...country,
      name: nameOf(country.code),
    }));
    rows.sort((a, b) => a.name.localeCompare(b.name, this.locale()));
    const first = this.suggested().flatMap((code) => rows.find((row) => row.code === code) ?? []);
    return { first, rest: rows.filter((row) => !first.includes(row)) };
  });
  protected readonly words = computed(() => plain(this.query().trim()));
  protected readonly matches = (row: Country & { name: string }) => {
    if (this.words() === "") return true;
    if (this.dial() && /^\+?\d+$/.test(this.words())) return row.dial.startsWith(this.words().replace("+", ""));
    return plain(row.name).includes(this.words()) || row.code.toLowerCase() === this.words();
  };
  protected readonly first = computed(() => this.all().first.filter(this.matches));
  protected readonly rows = computed(() => [...this.first(), ...this.all().rest.filter(this.matches)]);
  protected readonly activeOption = useActiveOption(
    () => this.rows().length,
    (index) => this.pick.emit(this.rows()[index].code),
    this.list,
  );
  protected onInputInput(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeOption.setActive(0);
  }
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly fieldText = fieldText;
  protected readonly cn = cn;
  protected readonly menuItem = menuItem;
  protected readonly flagOf = flagOf;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}

/** A country with its flag, chosen from a list that filters as people type. Names come in any language you ask for. */
@Component({
  selector: "button[liteCountryPicker]",
  imports: [CountryList, Icon, PopoverPanel, Portal],
  host: { "[attr.aria-label]": "null", "[attr.name]": "null", "data-slot": "country-picker", "[class]": "classes()" },
  hostDirectives: [Popover, PopoverTrigger],
  template: `
    @if (ariaLabel()) {
      <span class="sr-only">{{ ariaLabel() }},</span>
    }
    @if (value()) {
      <span aria-hidden="true">{{ flagOf(value()) }}</span>
      <!-- Browsers and Node can know a country under a slightly different name. -->
      <span class="min-w-0 flex-1 truncate">{{ countryNames(locale())(value()) }}</span>
    } @else {
      <span class="min-w-0 flex-1 truncate text-fg-muted">{{ l().placeholder }}</span>
    }
    <svg [liteIcon]="caretUpDownStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>

    @if (name()) {
      <input type="hidden" [attr.name]="name()" [value]="value()" />
    }

    <div
      *litePortal
      litePopoverPanel
      [aria-label]="l().search"
      align="start"
      [sideOffset]="4"
      [collisionPadding]="16"
      [class]="cn(floatingPanel, 'w-(--radix-popover-trigger-width) min-w-64 overflow-hidden rounded-md')"
    >
      <lite-country-list
        [value]="value()"
        (pick)="onCountryListPick($event)"
        [countries]="countries()"
        [suggested]="suggested() ?? []"
        [dial]="dial()"
        [locale]="locale()"
        [labels]="l()"
      ></lite-country-list>
    </div>
  `,
})
export class CountryPicker {
  protected readonly popover = inject(Popover);
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly name = input<string>();
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  readonly countries = input<string[]>();
  /** Codes to put first, such as the countries most of your customers live in. */
  readonly suggested = input<string[]>();
  /** Shows the calling codes, and finds a country by them. */
  readonly dial = input(false, { transform: booleanAttribute });
  /** Two-letter code, such as "ID". Empty when nothing is chosen. */
  readonly value = model("");
  /** Language of the country names. */
  readonly locale = input("en");
  readonly size = input<FieldSize>("md");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected onCountryListPick(code: string) {
    this.value.set(code);
    this.popover.open.set(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link",
      fieldSizes[this.size()],
      this.userClass(),
    ),
  );
  protected readonly flagOf = flagOf;
  protected readonly countryNames = countryNames;
  protected readonly caretUpDownStrokeIcon = caretUpDownStrokeIcon;
  protected readonly cn = cn;
  protected readonly floatingPanel = floatingPanel;
}
