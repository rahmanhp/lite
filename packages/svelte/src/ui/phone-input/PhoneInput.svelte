<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { countryNames, countryOfNumber, flagOf, getCountry } from "../countries";
  import { CountryList } from "../country-picker";
  import { fieldBox, fieldSizes, fieldText, useCaret } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import { format, LABELS, MAX_DIGITS, type PhoneInputProps } from "./phone-input";

  /**
   * A phone number with a list of calling codes. The digits group themselves while people type, a pasted "+62 812…"
   * picks its country, and the value is always the full number. Check the number itself on the server.
   */
  let {
    defaultValue = "",
    onValueChange,
    defaultCountry = "US",
    countries,
    suggested,
    locale = "en",
    size = "md",
    labels,
    class: className,
    disabled,
    name,
    value = $bindable(defaultValue),
    ...rest
  }: PhoneInputProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  let chosen = $state(untrack(() => countryOfNumber(defaultValue || (value ?? ""))?.code ?? defaultCountry));
  let open = $state(false);
  let box = $state<HTMLDivElement | null>(null);
  let field = $state<HTMLInputElement | null>(null);
  const caret = useCaret(
    () => field,
    (char) => /\d/.test(char),
    () => format(country, digits),
  );
  // A number from outside can belong to another country than the one that was chosen here.
  const dialOf = (code: string) => getCountry(code)?.dial ?? "";
  const country = $derived(value && !value.startsWith(`+${dialOf(chosen)}`) ? (countryOfNumber(value)?.code ?? chosen) : chosen);
  const dial = $derived(dialOf(country));
  const digits = $derived(value.replace(/\D/g, "").slice(dial.length));
  const write = (code: string, national: string) => {
    const kept = national.slice(0, MAX_DIGITS - dialOf(code).length);
    setValue(kept ? `+${dialOf(code)}${kept}` : "");
  };
</script>

<PopoverPrimitive.Root bind:open>
  <div bind:this={box} data-slot="phone-input" class={cn(fieldBox, fieldSizes[size], className)}>
    <PopoverPrimitive.Trigger
      {disabled}
      class="flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-l-md border-r border-line pr-2 pl-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:text-fg-subtle data-[state=open]:bg-muted"
    >
      <span class="sr-only">{l.country}, {countryNames(locale)(country)}</span>
      <span aria-hidden="true">{flagOf(country)}</span>
      <span class="tabular-nums">+{dial}</span>
      <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5 text-fg-muted" />
    </PopoverPrimitive.Trigger><input
      bind:this={field}
      type="tel"
      inputmode="tel"
      autocomplete="tel-national"
      value={format(country, digits)}
      {disabled}
      oninput={(event) => {
        const text = event.currentTarget.value;
        const before = text.slice(0, event.currentTarget.selectionStart ?? text.length).replace(/\D/g, "").length;
        if (text.trim().startsWith("+")) {
          const found = countryOfNumber(text);
          if (!found) {
            event.currentTarget.value = format(country, digits);
            return;
          }
          const national = text.replace(/\D/g, "").slice(found.dial.length);
          chosen = found.code;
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
      class={cn(fieldText, "px-3 tabular-nums")}
      {...rest}
    />{#if name}
      <input type="hidden" {name} {value} />
    {/if}
  </div>
  <PopoverPrimitive.Portal>
    <!-- After a choice people go on with the number, not with the button. -->
    <PopoverPrimitive.Content
      customAnchor={box}
      aria-label={l.country}
      align="start"
      sideOffset={4}
      collisionPadding={16}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        field?.focus();
      }}
      class={cn(floatingPanel, "w-(--bits-popover-anchor-width) min-w-72 overflow-hidden rounded-md")}
    >
      <CountryList
        value={country}
        onPick={(code) => {
          chosen = code;
          write(code, digits);
          open = false;
        }}
        {countries}
        {suggested}
        dial
        {locale}
        labels={l}
      />
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
