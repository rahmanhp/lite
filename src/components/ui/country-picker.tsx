"use client";

import { CaretUpDownStrokeIcon, CheckStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useMemo, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { COUNTRIES, countryNames, flagOf, type Country } from "./countries";
import { fieldSizes, fieldText, useActiveOption, useControlled, type FieldSize } from "./input-utils";
import { floatingPanel, menuItem } from "./overlay-styles";

const LABELS = { placeholder: "Choose a country", search: "Search countries", empty: "No country found" };
const NONE: string[] = [];
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export type CountryListProps = {
  value?: string;
  onPick: (code: string) => void;
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  countries?: string[];
  /** Codes to put first, such as the countries most of your customers live in. */
  suggested?: string[];
  /** Shows the calling codes, and finds a country by them. */
  dial?: boolean;
  locale: string;
  labels: typeof LABELS;
};

/** The search field and the list inside the panel. Shared by Country Picker and Phone Input. */
export function CountryList({ value, onPick, countries, suggested = NONE, dial = false, locale, labels: l }: CountryListProps) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const all = useMemo(() => {
    const nameOf = countryNames(locale);
    const rows = COUNTRIES.filter(({ code }) => !countries || countries.includes(code)).map((country) => ({ ...country, name: nameOf(country.code) }));
    rows.sort((a, b) => a.name.localeCompare(b.name, locale));
    const first = suggested.flatMap((code) => rows.find((row) => row.code === code) ?? []);
    return { first, rest: rows.filter((row) => !first.includes(row)) };
  }, [locale, countries, suggested]);

  const words = plain(query.trim());
  const matches = (row: Country & { name: string }) => {
    if (words === "") return true;
    if (dial && /^\+?\d+$/.test(words)) return row.dial.startsWith(words.replace("+", ""));
    return plain(row.name).includes(words) || row.code.toLowerCase() === words;
  };
  const first = all.first.filter(matches);
  const rows = [...first, ...all.rest.filter(matches)];
  const { active, setActive, onKeyDown } = useActiveOption(rows.length, (index) => onPick(rows[index].code), list);

  return (
    <>
      <div className="flex h-10 items-center gap-2 border-b border-line px-3 text-small">
        <MagnifyingStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        <input
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={`${id}-list`}
          aria-activedescendant={active < 0 ? undefined : `${id}-${rows[active].code}`}
          aria-label={l.search}
          placeholder={l.search}
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className={fieldText}
        />
      </div>
      <ul ref={list} id={`${id}-list`} role="listbox" aria-label={l.search} className="max-h-60 overflow-y-auto overscroll-contain p-1">
        {rows.map((row, i) => (
          <li
            key={row.code}
            id={`${id}-${row.code}`}
            role="option"
            aria-selected={row.code === value}
            data-highlighted={i === active ? "" : undefined}
            onPointerMove={() => i !== active && setActive(i)}
            onClick={() => onPick(row.code)}
            className={cn(menuItem, i === first.length - 1 && rows.length > first.length && "mb-2.25 after:absolute after:inset-x-0 after:-bottom-1.25 after:h-px after:bg-line")}
          >
            <span aria-hidden="true" className="w-5 shrink-0 text-center">
              {flagOf(row.code)}
            </span>
            <span className="min-w-0 flex-1 truncate">{row.name}</span>
            {dial && <span className="text-fg-muted tabular-nums">+{row.dial}</span>}
            {row.code === value && <CheckStrokeIcon aria-hidden="true" className="text-fg!" />}
          </li>
        ))}
      </ul>
      <p role="status" className="px-3 pb-6 text-center text-small text-fg-muted empty:hidden">
        {rows.length === 0 ? l.empty : ""}
      </p>
    </>
  );
}

export type CountryPickerProps = Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children"> &
  Pick<CountryListProps, "countries" | "suggested" | "dial"> & {
    /** Two-letter code, such as "ID". Empty when nothing is chosen. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (code: string) => void;
    /** Language of the country names. */
    locale?: string;
    size?: FieldSize;
    labels?: Partial<typeof LABELS>;
  };

/** A country with its flag, chosen from a list that filters as people type. Names come in any language you ask for. */
export function CountryPicker({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  countries,
  suggested,
  dial,
  locale = "en",
  size = "md",
  labels,
  name,
  className,
  "aria-label": ariaLabel,
  ...props
}: CountryPickerProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger
        data-slot="country-picker"
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link",
          fieldSizes[size],
          className,
        )}
        {...props}
      >
        {ariaLabel && <span className="sr-only">{ariaLabel}, </span>}
        {value ? (
          <>
            <span aria-hidden="true">{flagOf(value)}</span>
            {/* Browsers and Node can know a country under a slightly different name. */}
            <span suppressHydrationWarning className="min-w-0 flex-1 truncate">
              {countryNames(locale)(value)}
            </span>
          </>
        ) : (
          <span className="min-w-0 flex-1 truncate text-fg-muted">{l.placeholder}</span>
        )}
        <CaretUpDownStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </PopoverPrimitive.Trigger>
      {name && <input type="hidden" name={name} value={value} />}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={l.search}
          align="start"
          sideOffset={4}
          collisionPadding={16}
          className={cn(floatingPanel, "w-(--radix-popover-trigger-width) min-w-64 overflow-hidden rounded-md")}
        >
          <CountryList
            value={value}
            onPick={(code) => {
              setValue(code);
              setOpen(false);
            }}
            countries={countries}
            suggested={suggested}
            dial={dial}
            locale={locale}
            labels={l}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
