import { ChevronDownStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { FlatList } from "react-native";
import { useControlled } from "@/lib/controlled";
import { MenuRow } from "@/lib/menu";
import { EdgePanel } from "@/lib/overlay";
import { Box } from "./box";
import { useFieldControl } from "./field";
import { Icon } from "./icon";
import { Input } from "./input";
import { Pressable } from "./pressable";
import { Text } from "./text";

export type ComboboxOption = { value: string; label: string };
export type ComboboxProps = {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label"?: string;
  /** In the closed field, and in the search field of the list. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText: string;
  disabled?: boolean;
  invalid?: boolean;
};

/** Picks one of many options, with a search field. The list opens as a sheet, so the keyboard doesn't cover it. */
export function Combobox({ options, value, defaultValue = "", onValueChange, placeholder, emptyText, ...props }: ComboboxProps) {
  const [now, choose] = useControlled(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const field = useFieldControl(props);
  const chosen = options.find((option) => option.value === now);
  const words = query.trim().toLowerCase();
  const found = words ? options.filter((option) => option.label.toLowerCase().includes(words)) : options;
  const close = () => {
    setOpen(false);
    setQuery("");
  };
  return (
    <>
      <Pressable
        row
        align="center"
        gap={2}
        h={44}
        px={3}
        radius="control"
        border={open ? "link" : field.invalid ? "danger" : "lineStrong"}
        bg={field.disabled ? "muted" : "bg"}
        role="combobox"
        aria-expanded={open}
        aria-label={field["aria-label"] ?? placeholder}
        accessibilityValue={{ text: chosen?.label }}
        disabled={field.disabled}
        onPress={() => setOpen(true)}
      >
        <Box flex>
          <Text truncate color={chosen ? "fg" : "fgSubtle"}>
            {chosen?.label ?? placeholder}
          </Text>
        </Box>
        <Icon as={ChevronDownStrokeIcon} size={18} color="fgMuted" />
      </Pressable>
      <EdgePanel open={open} onClose={close} label={field["aria-label"] ?? placeholder} scroll={false}>
        <Box px={4} pb={2}>
          <Input autoFocus leadingIcon={<MagnifyingStrokeIcon />} aria-label={field["aria-label"] ?? placeholder} placeholder={placeholder} value={query} onValueChange={setQuery} autoCorrect={false} />
        </Box>
        <FlatList
          data={found}
          keyExtractor={(option) => option.value}
          keyboardShouldPersistTaps="handled"
          style={{ height: 360 }}
          contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
          ListEmptyComponent={
            <Text variant="small" color="fgMuted" align="center" style={{ paddingVertical: 24 }} aria-live="polite">
              {emptyText}
            </Text>
          }
          renderItem={({ item }) => (
            <MenuRow
              role="option"
              selected={item.value === now}
              aria-selected={item.value === now}
              onPress={() => {
                choose(item.value);
                close();
              }}
            >
              {item.label}
            </MenuRow>
          )}
        />
      </EdgePanel>
    </>
  );
}
