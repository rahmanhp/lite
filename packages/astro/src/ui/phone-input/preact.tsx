/** @jsxImportSource preact */
import { chevronDownStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Popover as PopoverPrimitive } from "@/lib/primitives";
import { countryNames, countryOfNumber, flagOf, getCountry } from "../countries/countries";
import { CountryList } from "../country-picker/preact";
import { fieldBox, type FieldSize, fieldSizes, fieldText } from "../input-utils/input-utils";
import { type FieldInputProps, useCaret, useControlled } from "../input-utils/preact";
import { floatingPanel } from "../overlay-styles/overlay-styles";
import { format, LABELS, MAX_DIGITS } from "./phone-input";

const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);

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
            <span className="sr-only">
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
              const text = event.currentTarget.value;
              const before = text.slice(0, event.currentTarget.selectionStart ?? text.length).replace(/\D/g, "").length;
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
