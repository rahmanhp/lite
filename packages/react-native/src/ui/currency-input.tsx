import { useMemo, useState } from "react";
import { useControlled } from "@/lib/controlled";
import { Input, type InputProps } from "./input";

export type CurrencyInputProps = Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "leadingIcon" | "trailing"> & {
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
};

/** How this language writes money. Read from written amounts, because not every engine can give the parts. */
function describe(locale: string, currency: string, decimals?: number) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const written = money.format(0);
  const first = written.search(/\d/);
  const point = new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(1.1).replace(/\d/g, "") || ".";
  const digits = written.replace(/\D/g, "").length;
  return { symbol: written.replace(/[\d.,\s\u00a0\u202f]/g, "") || currency, after: written.slice(0, first).trim() === "", point, decimals: decimals ?? digits - 1 };
}

/** An amount of money. The symbol and the separators follow the language, and the value is a plain number. */
export function CurrencyInput({ value: valueProp, defaultValue = null, onValueChange, currency, locale = "en-US", decimals, min = 0, max = Infinity, onBlur, inputStyle, ...props }: CurrencyInputProps) {
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const look = useMemo(() => describe(locale, currency, decimals), [locale, currency, decimals]);
  const show = (amount: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: look.decimals, maximumFractionDigits: look.decimals }).format(amount);
  const onText = (typed: string) => {
    const negative = min < 0 && typed.trim().startsWith("-");
    // Read the text by the language's own separator; the other one is only grouping.
    const [whole = "", ...rest] = Array.from(typed)
      .filter((char) => /\d/.test(char) || (char === look.point && look.decimals > 0))
      .join("")
      .split(look.point);
    const integer = whole.replace(/^0+(?=\d)/, "").slice(0, 15);
    const fraction = rest.length > 0 ? rest.join("").slice(0, look.decimals) : null;
    if (integer === "" && fraction === null) {
      setDraft(negative ? "-" : "");
      setValue(null);
      return;
    }
    setDraft(`${negative ? "-" : ""}${new Intl.NumberFormat(locale).format(Number(integer || 0))}${fraction === null ? "" : look.point + fraction}`);
    setValue(Number(`${integer || 0}.${fraction || 0}`) * (negative ? -1 : 1));
  };
  return (
    <Input
      inputMode={look.decimals > 0 ? "decimal" : "numeric"}
      placeholder={show(0)}
      {...props}
      value={draft ?? (value === null ? "" : show(value))}
      onValueChange={onText}
      leadingIcon={look.after ? undefined : look.symbol}
      trailing={look.after ? look.symbol : undefined}
      onBlur={(event) => {
        onBlur?.(event);
        setDraft(null);
        if (value === null) return;
        const kept = Math.min(max, Math.max(min, value));
        if (kept !== value) setValue(kept);
      }}
      inputStyle={[{ fontVariant: ["tabular-nums"] }, look.after && { textAlign: "right" }, inputStyle]}
    />
  );
}
