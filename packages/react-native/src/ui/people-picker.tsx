import { useRef, useState } from "react";
import { AccessibilityInfo, ScrollView, TextInput } from "react-native";
import { useControlled } from "@/lib/controlled";
import { fill, searchable } from "@/lib/fill";
import { MenuRow } from "@/lib/menu";
import { useColors } from "@/lib/theme";
import { Avatar, AvatarFallback, AvatarImage, type AvatarSize } from "./avatar";
import { Box } from "./box";
import { useFieldControl } from "./field";
import { InputBox, useInputText, type InputProps } from "./input";
import { TagChip } from "./tag-input";
import { Text } from "./text";

export type PickablePerson = {
  id: string;
  name: string;
  /** Second line, such as an email address or a team. */
  detail?: string;
  /** Picture. Without one, the initials are shown. */
  src?: string;
};
const LABELS = { people: "People", empty: "No one found", remove: "Remove {name}", added: "{name} added", removed: "{name} removed" };

export const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1]![0] : ""}`.toUpperCase();
};

/** A person's picture or initials. */
export function PersonAvatar({ person, size = 32 }: { person: Pick<PickablePerson, "name" | "src">; size?: AvatarSize }) {
  return (
    <Avatar size={size}>
      {person.src && <AvatarImage src={person.src} alt="" />}
      <AvatarFallback>{initialsOf(person.name)}</AvatarFallback>
    </Avatar>
  );
}

/** One person in a list of options. Shared by PeoplePicker and MentionInput. */
export function PersonOption({ person, selected, onPress }: { person: PickablePerson; selected: boolean; onPress: () => void }) {
  return (
    <MenuRow role="option" selected={selected} aria-selected={selected} aria-label={[person.name, person.detail].filter(Boolean).join(", ")} onPress={onPress}>
      <PersonAvatar person={person} />
      <Box flex>
        <Text variant="small" truncate>
          {person.name}
        </Text>
        {person.detail && (
          <Text variant="caption" color="fgMuted" truncate>
            {person.detail}
          </Text>
        )}
      </Box>
    </MenuRow>
  );
}

export type PeoplePickerProps = Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "size" | "leadingIcon" | "trailing"> & {
  people: PickablePerson[];
  /** Ids of the chosen people. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** The most people to choose. With 1, a new choice replaces the old one. */
  max?: number;
  /** Called while people type, to load others from a server. Set `people` to the result. */
  onSearch?: (query: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** People to assign, invite or share with. The list opens under the field, so the keyboard stays. */
export function PeoplePicker({ people, value: valueProp, defaultValue = [], onValueChange, max = Infinity, onSearch, labels, disabled, invalid, placeholder, onFocus, onBlur, style, inputStyle, ...props }: PeoplePickerProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const field = useFieldControl({ ...props, disabled, invalid });
  const look = useInputText("md", field.disabled);
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // People who were chosen stay known after a search returns others.
  const known = useRef(new Map<string, PickablePerson>());
  for (const person of people) if (value.includes(person.id)) known.current.set(person.id, person);
  const chosen = value.flatMap((id) => known.current.get(id) ?? []);
  const words = searchable(query.trim());
  const rows = people.filter((person) => searchable(`${person.name} ${person.detail ?? ""}`).includes(words));
  const search = (text: string) => {
    setQuery(text);
    onSearch?.(text);
  };
  const remove = (person: PickablePerson) => {
    setValue(value.filter((other) => other !== person.id));
    AccessibilityInfo.announceForAccessibility(fill(l.removed, { name: person.name }));
  };
  const toggle = (person: PickablePerson) => {
    if (value.includes(person.id)) remove(person);
    else {
      if (max > 1 && value.length >= max) return;
      setValue(max === 1 ? [person.id] : [...value, person.id]);
      AccessibilityInfo.announceForAccessibility(fill(l.added, { name: person.name }));
      if (max === 1 || value.length + 1 >= max) setOpen(false);
    }
    search("");
  };
  return (
    <Box gap={1}>
      <InputBox focused={open} invalid={field.invalid} disabled={field.disabled} style={[{ flexWrap: "wrap", gap: 6, paddingHorizontal: 8, paddingVertical: 7 }, style]}>
        {chosen.map((person) => (
          <TagChip key={person.id} leading={<PersonAvatar person={person} size={20} />} disabled={field.disabled} onRemove={() => remove(person)} removeLabel={fill(l.remove, { name: person.name })}>
            {person.name}
          </TagChip>
        ))}
        <TextInput
          autoCorrect={false}
          {...props}
          role="combobox"
          aria-expanded={open}
          aria-label={field["aria-label"] ?? l.people}
          accessibilityHint={field.accessibilityHint}
          editable={!field.disabled}
          value={query}
          placeholder={chosen.length === 0 ? placeholder : undefined}
          placeholderTextColor={colors.fgSubtle}
          selectionColor={colors.link}
          onChangeText={(text) => {
            search(text);
            setOpen(true);
          }}
          onKeyPress={(event) => {
            if (event.nativeEvent.key === "Backspace" && query === "" && chosen.length > 0) remove(chosen[chosen.length - 1]!);
          }}
          onFocus={(event) => {
            setOpen(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setOpen(false);
            onBlur?.(event);
          }}
          style={[look, { minWidth: 56, height: 28, paddingHorizontal: 4 }, inputStyle]}
        />
      </InputBox>
      {open && (
        <Box radius="card" border bg="bg" style={{ overflow: "hidden" }}>
          <ScrollView role="list" aria-label={l.people} nestedScrollEnabled keyboardShouldPersistTaps="always" style={{ maxHeight: 240 }} contentContainerStyle={{ padding: 4 }}>
            {rows.map((person) => (
              <PersonOption key={person.id} person={person} selected={value.includes(person.id)} onPress={() => toggle(person)} />
            ))}
            {rows.length === 0 && (
              <Text variant="small" color="fgMuted" align="center" aria-live="polite" style={{ paddingVertical: 20 }}>
                {l.empty}
              </Text>
            )}
          </ScrollView>
        </Box>
      )}
    </Box>
  );
}
