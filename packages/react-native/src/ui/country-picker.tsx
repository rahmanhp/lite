import { CaretUpDownStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react-native";
import { useMemo, useState } from "react";
import { FlatList } from "react-native";
import { useControlled } from "@/lib/controlled";
import { COUNTRIES, countryNames, flagOf } from "@/lib/countries";
import { FieldButton, type FieldButtonProps } from "@/lib/field-button";
import { searchable } from "@/lib/fill";
import { MenuRow, MenuSeparator } from "@/lib/menu";
import { EdgePanel } from "@/lib/overlay";
import { Box } from "./box";
import { Icon } from "./icon";
import { Input } from "./input";
import { Text } from "./text";

const LABELS = { placeholder: "Choose a country", search: "Search countries", empty: "No country found" };
const NONE: string[] = [];

export type CountrySheetProps = {
  open: boolean;
  onClose: () => void;
  value?: string;
  onPick: (code: string) => void;
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  countries?: string[];
  /** Codes to put first, such as the countries most of your customers live in. */
  suggested?: string[];
  /** Shows the calling codes, and finds a country by them. */
  dial?: boolean;
  /** Language of the country names. English when the engine of the app has no names in it. */
  locale?: string;
  /** Your own names, by code. */
  names?: Record<string, string>;
  labels?: Partial<typeof LABELS>;
};

/** The search field and the list, in a sheet. Shared by CountryPicker and PhoneInput. */
export function CountrySheet({ open, onClose, value, onPick, countries, suggested = NONE, dial = false, locale = "en", names, labels }: CountrySheetProps) {
  const l = { ...LABELS, ...labels };
  const [query, setQuery] = useState("");
  const all = useMemo(() => {
    const nameOf = countryNames(locale, names);
    const list = COUNTRIES.filter((country) => !countries || countries.includes(country.code)).map((country) => ({ ...country, name: nameOf(country.code) }));
    list.sort((a, b) => a.name.localeCompare(b.name, locale));
    return [...list.filter((country) => suggested.includes(country.code)), ...list.filter((country) => !suggested.includes(country.code))];
  }, [countries, suggested, locale, names]);
  const words = searchable(query.trim());
  const found = words ? all.filter((country) => searchable(country.name).includes(words) || country.code.toLowerCase() === words || (dial && country.dial.startsWith(words.replace(/^\+/, "")))) : all;
  const close = () => {
    setQuery("");
    onClose();
  };
  return (
    <EdgePanel open={open} onClose={close} label={l.placeholder} scroll={false}>
      <Box px={4} pb={2}>
        <Input leadingIcon={<MagnifyingStrokeIcon />} aria-label={l.search} placeholder={l.search} value={query} onValueChange={setQuery} autoCorrect={false} />
      </Box>
      <FlatList
        data={found}
        keyExtractor={(country) => country.code}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        style={{ height: 420 }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
        ListEmptyComponent={
          <Text variant="small" color="fgMuted" align="center" style={{ paddingVertical: 24 }} aria-live="polite">
            {l.empty}
          </Text>
        }
        renderItem={({ item, index }) => (
          <>
            {!words && suggested.length > 0 && index === suggested.length && <MenuSeparator />}
            <MenuRow
              role="option"
              selected={item.code === value}
              aria-selected={item.code === value}
              aria-label={dial ? `${item.name}, +${item.dial}` : item.name}
              onPress={() => {
                onPick(item.code);
                close();
              }}
            >
              <Text>{flagOf(item.code)}</Text>
              <Box flex>
                <Text truncate>{item.name}</Text>
              </Box>
              {dial && (
                <Text color="fgMuted" tabular>
                  +{item.dial}
                </Text>
              )}
            </MenuRow>
          </>
        )}
      />
    </EdgePanel>
  );
}

export type CountryPickerProps = Omit<FieldButtonProps, "children" | "onPress" | "open"> &
  Pick<CountrySheetProps, "countries" | "suggested" | "dial" | "locale" | "names" | "labels"> & {
    /** Two-letter code, such as "ID". Empty when nothing is chosen. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (code: string) => void;
  };

/** A country with its flag, chosen from a list that filters as people type. */
export function CountryPicker({ value: valueProp, defaultValue = "", onValueChange, countries, suggested, dial, locale = "en", names, labels, ...props }: CountryPickerProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const name = value ? countryNames(locale, names)(value) : undefined;
  return (
    <>
      <FieldButton open={open} valueText={name} onPress={() => setOpen(true)} {...props}>
        {value !== "" && <Text>{flagOf(value)}</Text>}
        <Box flex>
          <Text color={name ? "fg" : "fgSubtle"} truncate>
            {name ?? l.placeholder}
          </Text>
        </Box>
        <Icon as={CaretUpDownStrokeIcon} size={18} color="fgMuted" />
      </FieldButton>
      <CountrySheet open={open} onClose={() => setOpen(false)} value={value} onPick={setValue} {...{ countries, suggested, dial, locale, names, labels }} />
    </>
  );
}
