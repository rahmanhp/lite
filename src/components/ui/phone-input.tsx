"use client";

import { ChevronDownStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { countryNames, countryOfNumber, flagOf, getCountry } from "./countries";
import { CountryList } from "./country-picker";
import { fieldBox, fieldSizes, fieldText, useCaret, useControlled, type FieldInputProps, type FieldSize } from "./input-utils";
import { floatingPanel } from "./overlay-styles";

const LABELS = { country: "Country code", placeholder: "Choose a country", search: "Search countries", empty: "No country found" };

/** How people in a country group the digits of a mobile number. Others get groups of 3, 3 and 4. */
const GROUPS: Record<string, number[]> = {
  AU: [3, 3, 3], BR: [2, 5, 4], CN: [3, 4, 4], DE: [3, 4, 4], DK: [2, 2, 2, 2], ES: [3, 3, 3], FR: [1, 2, 2, 2, 2], GB: [4, 6], HK: [4, 4],
  ID: [3, 4, 5], IN: [5, 5], IT: [3, 3, 4], JP: [2, 4, 4], KR: [2, 4, 4], MY: [2, 4, 4], NL: [1, 4, 4], NO: [3, 2, 3], NZ: [2, 3, 4], PL: [3, 3, 3],
  PT: [3, 3, 3], RU: [3, 3, 2, 2], SE: [2, 3, 2, 2], SG: [4, 4], TH: [2, 3, 4], TW: [3, 3, 3], VN: [3, 3, 3],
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

export type PhoneInputProps = FieldInputProps & {
  /** The full number with its calling code and no spaces, such as "+628123456789". Empty when nothing is typed. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Country to start with while the number is empty. */
  defaultCountry?: string;
  /** Codes to offer. All of them by default. */
  countries?: string[];
  /** Codes to put first in the list. */
  suggested?: string[];
  /** Language of the country names. */
  locale?: string;
  size?: FieldSize;
  labels?: Partial<typeof LABELS>;
};

/**
 * A phone number with a list of calling codes. The digits group themselves while people type, a pasted "+62 812…"
 * picks its country, and the value is always the full number. Check the number itself on the server.
 */
export function PhoneInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  defaultCountry = "US",
  countries,
  suggested,
  locale = "en",
  size = "md",
  labels,
  className,
  disabled,
  name,
  ...props
}: PhoneInputProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [chosen, setChosen] = useState(() => countryOfNumber(defaultValue || (valueProp ?? ""))?.code ?? defaultCountry);
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const caret = useCaret(field, (char) => /\d/.test(char));

  // A number from outside can belong to another country than the one that was chosen here.
  const dialOf = (code: string) => getCountry(code)?.dial ?? "";
  const country = value && !value.startsWith(`+${dialOf(chosen)}`) ? (countryOfNumber(value)?.code ?? chosen) : chosen;
  const dial = dialOf(country);
  const digits = value.replace(/\D/g, "").slice(dial.length);

  const write = (code: string, national: string) => {
    const kept = national.slice(0, MAX_DIGITS - dialOf(code).length);
    setValue(kept ? `+${dialOf(code)}${kept}` : "");
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <div data-slot="phone-input" className={cn(fieldBox, fieldSizes[size], className)}>
          <PopoverPrimitive.Trigger
            disabled={disabled}
            className="flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-l-md border-r border-line pr-2 pl-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:text-fg-subtle data-[state=open]:bg-muted"
          >
            <span className="sr-only" suppressHydrationWarning>
              {l.country}, {countryNames(locale)(country)}
            </span>
            <span aria-hidden="true">{flagOf(country)}</span>
            <span className="tabular-nums">+{dial}</span>
            <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5 text-fg-muted" />
          </PopoverPrimitive.Trigger>
          <input
            ref={field}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={format(country, digits)}
            disabled={disabled}
            onChange={(event) => {
              const text = event.target.value;
              const before = text.slice(0, event.target.selectionStart ?? text.length).replace(/\D/g, "").length;
              if (text.trim().startsWith("+")) {
                const found = countryOfNumber(text);
                if (!found) return;
                const national = text.replace(/\D/g, "").slice(found.dial.length);
                setChosen(found.code);
                write(found.code, national);
                caret(national.length);
                return;
              }
              let national = text.replace(/\D/g, "");
              // The 0 people dial inside their own country is not part of the full number (Italy keeps it).
              const zero = national.startsWith("0") && dial !== "39";
              if (zero) national = national.replace(/^0+/, "");
              write(country, national);
              caret(zero ? before - 1 : before);
            }}
            className={cn(fieldText, "px-3 tabular-nums")}
            {...props}
          />
          {name && <input type="hidden" name={name} value={value} />}
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={l.country}
          align="start"
          sideOffset={4}
          collisionPadding={16}
          // After a choice people go on with the number, not with the button.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            field.current?.focus();
          }}
          className={cn(floatingPanel, "w-(--radix-popover-trigger-width) min-w-72 overflow-hidden rounded-md")}
        >
          <CountryList
            value={country}
            onPick={(code) => {
              setChosen(code);
              write(code, digits);
              setOpen(false);
            }}
            countries={countries}
            suggested={suggested}
            dial
            locale={locale}
            labels={l}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
