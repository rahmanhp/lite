/** What `Intl` knows about writing money in this language. */
export function describe(locale: string, currency: string, decimals?: number) {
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
