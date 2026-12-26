import { CancelStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { AccessibilityInfo, TextInput } from "react-native";
import { useControlled } from "@/lib/controlled";
import { Enter } from "@/lib/enter";
import { fill } from "@/lib/fill";
import { Shake } from "@/lib/shake";
import { useColors } from "@/lib/theme";
import { Box } from "./box";
import { useFieldControl } from "./field";
import { Icon } from "./icon";
import { InputBox, useInputText, type InputProps } from "./input";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { tags: "Tags", remove: "Remove {tag}", removed: "{tag} removed", added: "{tag} added", exists: "{tag} is already there" };

export type TagChipProps = {
  /** Picture before the text, such as an avatar. */
  leading?: ReactNode;
  invalid?: boolean;
  /** Shows the remove button when set. */
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  children: string;
};

/** One value in a field, with a button that removes it. */
export function TagChip({ leading, invalid, onRemove, removeLabel, disabled, children }: TagChipProps) {
  const color = invalid ? "danger" : disabled ? "fgMuted" : "fg";
  const removable = onRemove && !disabled;
  return (
    <Enter pop style={{ maxWidth: "100%" }}>
      <Box row align="center" gap={1.5} h={28} radius="md" pl={leading ? 1 : 2.5} pr={removable ? 0 : 2.5} bg={invalid ? "dangerSubtle" : "muted"}>
        {leading}
        <Text variant="small" color={color} truncate>
          {children}
        </Text>
        {removable && (
          <Pressable align="center" justify="center" size={28} aria-label={removeLabel} hitSlop={{ top: 8, bottom: 8, right: 6 }} onPress={onRemove}>
            <Icon as={CancelStrokeIcon} size={14} color={color} />
          </Pressable>
        )}
      </Box>
    </Enter>
  );
}

export type TagInputProps = Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "size" | "leadingIcon" | "trailing"> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** The most tags the field takes. */
  max?: number;
  /** A regular expression every tag should match, such as an email address. Tags that don't are shown as errors. */
  pattern?: string;
  labels?: Partial<typeof LABELS>;
};

/** Words that become tags after the return key or a comma. Backspace in the empty field takes the last one back. */
export function TagInput({ value: valueProp, defaultValue = [], onValueChange, max = Infinity, pattern, labels, disabled, invalid, placeholder, onBlur, onFocus, style, inputStyle, ...props }: TagInputProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const state = useFieldControl({ ...props, disabled, invalid });
  const look = useInputText("md", state.disabled);
  const [tags, setTags] = useControlled(valueProp, defaultValue, onValueChange);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [repeat, setRepeat] = useState({ tag: "", count: 0 });
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const valid = (tag: string) => !pattern || new RegExp(pattern, "u").test(tag);
  const add = (raw: string) => {
    const next = [...tags];
    let twice = "";
    for (const part of raw.split(/[,;\n\t]/)) {
      const tag = part.trim();
      if (!tag || next.length >= max) continue;
      const same = next.find((other) => other.toLowerCase() === tag.toLowerCase());
      if (same) twice = same;
      else next.push(tag);
    }
    if (next.length > tags.length) {
      setTags(next);
      AccessibilityInfo.announceForAccessibility(fill(l.added, { tag: next.slice(tags.length).join(", ") }));
    } else if (twice) {
      setRepeat({ tag: twice, count: repeat.count + 1 });
      AccessibilityInfo.announceForAccessibility(fill(l.exists, { tag: twice }));
    }
    setText("");
  };
  const remove = (tag: string) => {
    setTags(tags.filter((other) => other !== tag));
    AccessibilityInfo.announceForAccessibility(fill(l.removed, { tag }));
  };
  return (
    <InputBox focused={focused} invalid={state.invalid} disabled={state.disabled} style={[{ flexWrap: "wrap", gap: 6, paddingHorizontal: 8, paddingVertical: 7 }, style]}>
      {tags.map((tag) => (
        <Shake key={tag} count={repeat.tag === tag ? repeat.count : 0} style={{ maxWidth: "100%" }}>
          <TagChip invalid={!valid(tag)} disabled={state.disabled} onRemove={() => remove(tag)} removeLabel={fill(l.remove, { tag })}>
            {tag}
          </TagChip>
        </Shake>
      ))}
      {tags.length < max && (
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          {...props}
          ref={field}
          aria-label={state["aria-label"] ?? l.tags}
          accessibilityHint={state.accessibilityHint}
          editable={!state.disabled}
          submitBehavior="submit"
          value={text}
          placeholder={tags.length === 0 ? placeholder : undefined}
          placeholderTextColor={colors.fgSubtle}
          selectionColor={colors.link}
          onChangeText={(next) => (/[,;\n\t]/.test(next) ? add(next) : setText(next))}
          onSubmitEditing={() => text.trim() && add(text)}
          onKeyPress={(event) => {
            if (event.nativeEvent.key === "Backspace" && text === "" && tags.length > 0) remove(tags[tags.length - 1]!);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
            if (text.trim()) add(text);
          }}
          style={[look, { minWidth: 56, height: 28, paddingHorizontal: 4 }, inputStyle]}
        />
      )}
    </InputBox>
  );
}
