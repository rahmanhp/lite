import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState } from "react";
import { TextInput } from "react-native";
import { useControlled } from "@/lib/controlled";
import { useColors } from "@/lib/theme";
import { useFieldControl } from "./field";
import { InputBox, useInputText, type InputProps } from "./input";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { decrease: "Decrease", increase: "Increase" };

export type NumberInputProps = Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "leadingIcon" | "trailing"> & {
  value?: number | null;
  defaultValue?: number | null;
  /** `null` when the field is empty. */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** How much a button adds. */
  step?: number;
  /** A unit after the number, such as "kg". */
  suffix?: string;
  labels?: Partial<typeof LABELS>;
};

const decimals = (n: number) => String(n).split(".")[1]?.length ?? 0;

/** A number with buttons to change it. Hold a button to go on. */
export function NumberInput({ value: valueProp, defaultValue = null, onValueChange, min = -Infinity, max = Infinity, step = 1, size = "md", suffix, labels, disabled, invalid, onBlur, onFocus, style, inputStyle, ...props }: NumberInputProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const field = useFieldControl({ ...props, disabled, invalid });
  const text = useInputText(size, field.disabled);
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(value);
  latest.current = value;
  const release = () => clearTimeout(timer.current);
  useEffect(() => release, []);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const add = (steps: number) => {
    const now = latest.current;
    // From an empty field, the first step lands on the lowest number (or on 0).
    const next = now === null ? clamp(0) : clamp(now + steps * step);
    const rounded = Number(next.toFixed(Math.max(decimals(step), decimals(now ?? 0))));
    latest.current = rounded;
    setDraft(null);
    setValue(rounded);
    return rounded;
  };
  const hold = (steps: number) => {
    const next = add(steps);
    if (next > min && next < max) timer.current = setTimeout(() => hold(steps), 60);
  };
  const stepper = (steps: 1 | -1) => (
    <Pressable
      align="center"
      justify="center"
      w={44}
      hitSlop={0}
      pressedBg="muted"
      aria-label={steps < 0 ? l.decrease : l.increase}
      disabled={field.disabled || (value !== null && (steps < 0 ? value <= min : value >= max))}
      onPress={() => add(steps)}
      onLongPress={() => hold(steps)}
      delayLongPress={400}
      onPressOut={release}
      style={{ alignSelf: "stretch", borderColor: colors.line, [steps < 0 ? "borderEndWidth" : "borderStartWidth"]: 1 }}
    >
      <Icon as={steps < 0 ? MinusStrokeIcon : PlusStrokeIcon} size={18} color="fgMuted" />
    </Pressable>
  );
  return (
    <InputBox size={size} focused={focused} invalid={field.invalid} disabled={field.disabled} style={[{ paddingHorizontal: 0 }, style]}>
      {stepper(-1)}
      <TextInput
        {...props}
        aria-label={field["aria-label"]}
        accessibilityHint={field.accessibilityHint}
        aria-valuetext={value === null ? undefined : [value, suffix].filter((part) => part !== undefined).join(" ")}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => add(event.nativeEvent.actionName === "increment" ? 1 : -1)}
        editable={!field.disabled}
        inputMode={step % 1 === 0 && min >= 0 ? "numeric" : "decimal"}
        keyboardType={min < 0 ? "numbers-and-punctuation" : undefined}
        value={draft ?? (value === null ? "" : String(value))}
        placeholderTextColor={colors.fgSubtle}
        selectionColor={colors.link}
        onChangeText={(typed) => {
          const next = typed.replace(",", ".");
          if (!/^-?\d*\.?\d*$/.test(next)) return;
          setDraft(next);
          if (next === "") setValue(null);
          else if (next !== "-" && next !== "." && next !== "-.") setValue(Number(next));
        }}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
          setDraft(null);
          if (value !== null && clamp(value) !== value) setValue(clamp(value));
        }}
        style={[text, { textAlign: "center", fontVariant: ["tabular-nums"] }, inputStyle]}
      />
      {suffix && (
        <Text variant="small" color="fgMuted" style={{ flexShrink: 0 }}>
          {suffix}
        </Text>
      )}
      {stepper(1)}
    </InputBox>
  );
}
