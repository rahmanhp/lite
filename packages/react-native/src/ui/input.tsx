import { useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { TextInput, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import { content } from "@/lib/content";
import { fontOf, TYPE, useLiteTheme } from "@/lib/theme";
import { Box } from "./box";
import { useFieldControl } from "./field";

const SIZES = { sm: { h: 36, px: 2.5, type: "small" }, md: { h: 44, px: 3, type: "body" }, lg: { h: 50, px: 3.5, type: "body" } } as const;
export type InputSize = keyof typeof SIZES;

/** The box of every field you type in: its line shows focus and errors. */
export function InputBox({ size = "md", focused, invalid, disabled, children, style }: { size?: InputSize; focused?: boolean; invalid?: boolean; disabled?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { h, px } = SIZES[size];
  const { colors } = useLiteTheme();
  const line = colors[disabled ? "line" : invalid ? "danger" : focused ? "link" : "lineStrong"];
  return (
    <Box
      row
      align="center"
      gap={2}
      px={px}
      radius="control"
      border={line}
      bg={disabled ? "muted" : "bg"}
      // The line gets thicker inward, so nothing moves.
      style={[{ minHeight: h, overflow: "hidden" }, focused && !disabled && { boxShadow: `inset 0 0 0 1px ${line}` }, style]}
    >
      {children}
    </Box>
  );
}

/** The look of the text in a field. */
export function useInputText(size: InputSize = "md", disabled = false): TextStyle {
  const { colors, fonts } = useLiteTheme();
  const type = TYPE[SIZES[size].type];
  // No line height: iOS puts the text too low with one.
  return { flex: 1, minWidth: 0, paddingVertical: 0, fontSize: type.fontSize, color: disabled ? colors.fgSubtle : colors.fg, outlineStyle: "none" as "solid", ...fontOf(fonts, "regular") };
}

export type InputProps = Omit<TextInputProps, "style" | "ref"> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  size?: InputSize;
  disabled?: boolean;
  invalid?: boolean;
  /** Called with the text. The same as `onChangeText`. */
  onValueChange?: (value: string) => void;
  /** An icon before the text. */
  leadingIcon?: ReactNode;
  /** Something after the text, such as a unit or a button. */
  trailing?: ReactNode;
  /** The box around the field. */
  style?: StyleProp<ViewStyle>;
  /** The text itself. */
  inputStyle?: StyleProp<TextStyle>;
};

export function Input({ size = "md", leadingIcon, trailing, onValueChange, onChangeText, onFocus, onBlur, style, inputStyle, disabled, invalid, ...props }: InputProps) {
  const { colors } = useLiteTheme();
  const [focused, setFocused] = useState(false);
  const field = useFieldControl({ ...props, disabled, invalid });
  const text = useInputText(size, field.disabled);
  return (
    <InputBox size={size} focused={focused} invalid={field.invalid} disabled={field.disabled} style={style}>
      {content(leadingIcon, { iconSize: 18 }, colors.fgMuted)}
      <TextInput
        {...props}
        aria-label={field["aria-label"]}
        accessibilityHint={field.accessibilityHint}
        editable={!field.disabled && props.editable !== false}
        placeholderTextColor={colors.fgSubtle}
        selectionColor={colors.link}
        cursorColor={colors.link}
        onChangeText={(next) => {
          onChangeText?.(next);
          onValueChange?.(next);
        }}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[text, inputStyle]}
      />
      {content(trailing, { iconSize: 18, variant: "small" }, colors.fgMuted)}
    </InputBox>
  );
}
