"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { fieldBox, fieldSizes, fieldText, useCaret, useControlled, type FieldInputProps, type FieldSize } from "./input-utils";

export type CurrencyInputProps = Omit<FieldInputProps, "min" | "max"> & {
  value?: number | null;
  defaultValue?: number | null;
  /** `null` when the field is empty. */
  onValueChange?: (value: number | null) => void;
  /** Three-letter code, such as "IDR". */
  currency: string;
  /** Decides the separators and where the symbol goes: "id-ID" writes "Rp 1.250.000". */
  locale?: string;
  /** Digits after the separator. By default what the currency uses. */
  decimals?: number;
  min?: number;
  max?: number;
  size?: FieldSize;
};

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
export function CurrencyInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  currency,
  locale = "en-US",
  decimals,
  min = 0,
  max = Infinity,
  size = "md",
  className,
  name,
  onBlur,
  ...props
}: CurrencyInputProps) {
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const style = describe(locale, currency, decimals);
  const caret = useCaret(field, (char) => /[\d-]/.test(char) || (char === style.point && style.decimals > 0));
  const show = (amount: number, places = style.decimals) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }).format(amount);

  const onText = (text: string, at: number) => {
    const negative = min < 0 && text.trim().startsWith("-");
    // Read the text by the language's own separator; the other one is only grouping.
    const clean = (part: string) => Array.from(part).filter((char) => /\d/.test(char) || (char === style.point && style.decimals > 0)).join("");
    const [whole = "", ...rest] = clean(text).split(style.point);
    const integer = whole.replace(/^0+(?=\d)/, "").slice(0, 15);
    const fraction = rest.length > 0 ? rest.join("").slice(0, style.decimals) : null;
    if (integer === "" && fraction === null) {
      setDraft(negative ? "-" : "");
      setValue(null);
      return;
    }
    const amount = Number(`${integer || 0}.${fraction || 0}`) * (negative ? -1 : 1);
    const grouped = new Intl.NumberFormat(locale).format(Number(integer || 0));
    setDraft(`${negative ? "-" : ""}${grouped}${fraction === null ? "" : style.point + fraction}`);
    setValue(amount);
    const before = clean(text.slice(0, at));
    caret(before.replace(/^0+(?=\d)/, "").length + (negative ? 1 : 0));
  };

  const symbol = (
    <span aria-hidden="true" className={cn("shrink-0 text-fg-muted", style.after ? "pr-3" : "pl-3")}>
      {style.symbol}
    </span>
  );
  return (
    <div data-slot="currency-input" className={cn(fieldBox, fieldSizes[size], className)}>
      {!style.after && symbol}
      <input
        ref={field}
        type="text"
        inputMode={style.decimals > 0 ? "decimal" : "numeric"}
        autoComplete="off"
        value={draft ?? (value === null ? "" : show(value))}
        placeholder={show(0)}
        onChange={(event) => onText(event.target.value, event.target.selectionStart ?? event.target.value.length)}
        onBlur={(event) => {
          onBlur?.(event);
          setDraft(null);
          if (value === null) return;
          const kept = Math.min(max, Math.max(min, value));
          if (kept !== value) setValue(kept);
        }}
        className={cn(fieldText, "tabular-nums", style.after ? "pr-2 pl-3 text-right" : "pr-3 pl-2")}
        {...props}
      />
      {style.after && symbol}
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </div>
  );
}
