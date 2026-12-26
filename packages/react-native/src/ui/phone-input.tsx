import { ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { TextInput } from "react-native";
import { useControlled } from "@/lib/controlled";
import { countryNames, countryOfNumber, flagOf, getCountry } from "@/lib/countries";
import { useColors } from "@/lib/theme";
import { CountrySheet, type CountrySheetProps } from "./country-picker";
import { useFieldControl } from "./field";
import { Icon } from "./icon";
import { InputBox, useInputText, type InputProps } from "./input";
import { Pressable } from "./pressable";
import { Text } from "./text";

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

export type PhoneInputProps = Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "leadingIcon" | "trailing"> &
  Pick<CountrySheetProps, "countries" | "suggested" | "locale" | "names"> & {
    /** The full number with its calling code and no spaces, such as "+628123456789". Empty when nothing is typed. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Country to start with while the number is empty. */
    defaultCountry?: string;
    labels?: Partial<typeof LABELS>;
  };

/** A phone number with its country. The number is grouped while people type, and a pasted "+62…" picks its country. */
export function PhoneInput({ value: valueProp, defaultValue = "", onValueChange, defaultCountry = "US", countries, suggested, locale = "en", names, size = "md", labels, disabled, invalid, onFocus, onBlur, style, inputStyle, ...props }: PhoneInputProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const field = useFieldControl({ ...props, disabled, invalid });
  const text = useInputText(size, field.disabled);
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [chosen, setChosen] = useState(() => countryOfNumber(defaultValue || (valueProp ?? ""))?.code ?? defaultCountry);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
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
    <>
      <InputBox size={size} focused={focused} invalid={field.invalid} disabled={field.disabled} style={[{ paddingStart: 0 }, style]}>
        <Pressable
          row
          align="center"
          gap={1.5}
          pl={3}
          pr={2}
          hitSlop={0}
          pressedBg="muted"
          inert={field.disabled}
          aria-expanded={open}
          aria-label={`${l.country}, ${countryNames(locale, names)(country)}, +${dial}`}
          onPress={() => setOpen(true)}
          style={{ alignSelf: "stretch", borderEndWidth: 1, borderColor: colors.line }}
        >
          <Text>{flagOf(country)}</Text>
          <Text tabular>+{dial}</Text>
          <Icon as={ChevronDownStrokeIcon} size={14} color="fgMuted" />
        </Pressable>
        <TextInput
          inputMode="tel"
          autoComplete="tel"
          {...props}
          aria-label={field["aria-label"]}
          accessibilityHint={field.accessibilityHint}
          editable={!field.disabled}
          value={format(country, digits)}
          placeholderTextColor={colors.fgSubtle}
          selectionColor={colors.link}
          onChangeText={(typed) => {
            const all = typed.replace(/\D/g, "");
            const found = typed.trim().startsWith("+") ? countryOfNumber(typed) : undefined;
            if (found) {
              setChosen(found.code);
              write(found.code, all.slice(found.dial.length));
            } else if (!typed.trim().startsWith("+")) write(country, all);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[text, { fontVariant: ["tabular-nums"] }, inputStyle]}
        />
      </InputBox>
      <CountrySheet
        open={open}
        onClose={() => setOpen(false)}
        value={country}
        onPick={(code) => {
          setChosen(code);
          write(code, digits);
        }}
        dial
        {...{ countries, suggested, locale, names }}
        labels={{ placeholder: l.placeholder, search: l.search, empty: l.empty }}
      />
    </>
  );
}
