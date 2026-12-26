<script lang="ts">
  import { cn } from "@/lib/cn";
  import { fieldBox, fieldSizes, fieldText, useCaret } from "../input-utils";
  import { type CurrencyInputProps, describe } from "./currency-input";

  /**
   * An amount of money. The symbol and the separators follow the language, thousands group themselves while people
   * type, and the value is a plain number.
   */
  let {
    defaultValue = null,
    onValueChange,
    currency,
    locale = "en-US",
    decimals,
    min = 0,
    max = Infinity,
    size = "md",
    class: className,
    name,
    onblur,
    value = $bindable(defaultValue),
    ...others
  }: CurrencyInputProps = $props();

  const setValue = (next: number | null) => {
    value = next;
    onValueChange?.(next);
  };
  let draft = $state<string | null>(null);
  let field = $state<HTMLInputElement | null>(null);
  const style = $derived(describe(locale, currency, decimals));
  const caret = useCaret(
    () => field,
    (char) => /[\d-]/.test(char) || (char === style.point && style.decimals > 0),
    () => text,
  );
  const show = (amount: number, places = style.decimals) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }).format(amount);
  const text = $derived(draft ?? (value === null ? "" : show(value)));
  const onText = (typed: string, at: number) => {
    const negative = min < 0 && typed.trim().startsWith("-");
    // Read the text by the language's own separator; the other one is only grouping.
    const clean = (part: string) =>
      Array.from(part)
        .filter((char) => /\d/.test(char) || (char === style.point && style.decimals > 0))
        .join("");
    const [whole = "", ...rest] = clean(typed).split(style.point);
    const integer = whole.replace(/^0+(?=\d)/, "").slice(0, 15);
    const fraction = rest.length > 0 ? rest.join("").slice(0, style.decimals) : null;
    if (integer === "" && fraction === null) {
      draft = negative ? "-" : "";
      setValue(null);
      caret(draft.length);
      return;
    }
    const amount = Number(`${integer || 0}.${fraction || 0}`) * (negative ? -1 : 1);
    const grouped = new Intl.NumberFormat(locale).format(Number(integer || 0));
    draft = `${negative ? "-" : ""}${grouped}${fraction === null ? "" : style.point + fraction}`;
    setValue(amount);
    const before = clean(typed.slice(0, at));
    caret(before.replace(/^0+(?=\d)/, "").length + (negative ? 1 : 0));
  };
</script>

{#snippet symbol()}
  <span aria-hidden="true" class={cn("shrink-0 text-fg-muted", style.after ? "pr-3" : "pl-3")}>{style.symbol}</span>
{/snippet}

<div data-slot="currency-input" class={cn(fieldBox, fieldSizes[size], className)}>
  {#if !style.after}
    {@render symbol()}
  {/if}<input
    bind:this={field}
    type="text"
    inputmode={style.decimals > 0 ? "decimal" : "numeric"}
    autocomplete="off"
    value={text}
    placeholder={show(0)}
    oninput={(event) => onText(event.currentTarget.value, event.currentTarget.selectionStart ?? event.currentTarget.value.length)}
    onblur={(event) => {
      onblur?.(event);
      draft = null;
      if (value === null) return;
      const kept = Math.min(max, Math.max(min, value));
      if (kept !== value) setValue(kept);
    }}
    class={cn(fieldText, "tabular-nums", style.after ? "pr-2 pl-3 text-right" : "pr-3 pl-2")}
    {...others}
  />{#if style.after}
    {@render symbol()}
  {/if}{#if name}
    <input type="hidden" {name} value={value ?? ""} />
  {/if}
</div>
