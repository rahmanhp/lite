import { useState, type ReactNode } from "react";
import { Platform, ScrollView } from "react-native";
import { useControlled } from "@/lib/controlled";
import { searchable } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box } from "./box";
import { PersonOption, type PickablePerson } from "./people-picker";
import { Text } from "./text";
import { Textarea, type TextareaProps } from "./textarea";

const LABELS = { people: "People to mention" };

export type MentionInputProps = Omit<TextareaProps, "value" | "defaultValue" | "onValueChange" | "onChangeText" | "children"> & {
  people: PickablePerson[];
  value?: string;
  defaultValue?: string;
  /** The text, and the ids of the people whose names are in it. */
  onValueChange?: (value: string, mentioned: string[]) => void;
  /** Called with what is typed after the @, to load others from a server. */
  onSearch?: (query: string) => void;
  labels?: Partial<typeof LABELS>;
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Text in which people can be named: an @ opens the list, and the names in the text stand out. */
export function MentionInput({ people, value: valueProp, defaultValue = "", onValueChange, onSearch, labels, onSelectionChange, onBlur, ...props }: MentionInputProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [value, setInner] = useControlled(valueProp, defaultValue);
  const [caret, setCaret] = useState(value.length);
  const [focused, setFocused] = useState(false);
  // Longest names first, so "@Ayu Pratama" wins over "@Ayu".
  const names = people.map((person) => person.name).sort((a, b) => b.length - a.length);
  const pattern = names.length > 0 ? new RegExp(`@(?:${names.map(escape).join("|")})(?![A-Za-z0-9\\u00c0-\\u024f])`, "g") : null;
  const change = (next: string) => {
    setInner(next);
    const found = new Set(pattern ? next.match(pattern) : []);
    onValueChange?.(next, people.filter((person) => found.has(`@${person.name}`)).map((person) => person.id));
  };
  /** An @ at the start of a word, and up to two words after it, right before the caret. */
  const lookAt = (text: string, end: number) => {
    const match = /(?:^|[\s(])@([^\s@]*(?: [^\s@]*)?)$/.exec(text.slice(0, end));
    return match ? { start: end - match[1]!.length - 1, query: match[1]! } : null;
  };
  const at = focused ? lookAt(value, caret) : null;
  const query = searchable(at?.query ?? "");
  const options = at
    ? people.filter((person) => {
        const name = searchable(person.name);
        return name.startsWith(query) || name.split(/\s+/).some((word) => word.startsWith(query));
      })
    : [];
  const pick = (person: PickablePerson) => {
    if (!at) return;
    const before = `${value.slice(0, at.start)}@${person.name} `;
    setCaret(before.length);
    change(before + value.slice(at.start + 1 + at.query.length).replace(/^ /, ""));
  };
  const parts: ReactNode[] = [];
  let done = 0;
  for (const match of pattern ? value.matchAll(pattern) : []) {
    parts.push(value.slice(done, match.index));
    parts.push(
      <Text key={match.index} style={{ backgroundColor: colors.primarySubtle, color: colors.link }}>
        {match[0]}
      </Text>,
    );
    done = match.index + match[0].length;
  }
  parts.push(value.slice(done));
  return (
    <Box gap={1}>
      <Textarea
        {...props}
        // On a device the text is drawn in parts, so names get their color. The web can only show it plain.
        {...(Platform.OS === "web" ? { value } : { children: <Text style={{ lineHeight: undefined }}>{parts}</Text> })}
        onValueChange={(next) => {
          // The caret moves by as much as the text grew; `onSelectionChange` comes later on some devices.
          const end = Math.max(0, caret + next.length - value.length);
          setCaret(end);
          change(next);
          const found = lookAt(next, end);
          if (found && found.query !== at?.query) onSearch?.(found.query);
        }}
        onSelectionChange={(event) => {
          onSelectionChange?.(event);
          setCaret(event.nativeEvent.selection.end);
        }}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {options.length > 0 && (
        <Box radius="card" border bg="bg" style={{ overflow: "hidden" }}>
          <ScrollView role="list" aria-label={l.people} nestedScrollEnabled keyboardShouldPersistTaps="always" style={{ maxHeight: 200 }} contentContainerStyle={{ padding: 4 }}>
            {options.map((person) => (
              <PersonOption key={person.id} person={person} selected={false} onPress={() => pick(person)} />
            ))}
          </ScrollView>
        </Box>
      )}
    </Box>
  );
}
