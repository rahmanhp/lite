import { createContext, useContext, useRef, useState, type ComponentRef } from "react";
import { TextInput } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useControlled } from "@/lib/controlled";
import { useLoop } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { useFieldControl } from "./field";
import { Text } from "./text";

type Code = { value: string; focused: boolean; invalid: boolean; length: number };
const CodeContext = createContext<Code>({ value: "", focused: false, invalid: false, length: 0 });

export type InputOTPProps = BoxProps & {
  maxLength: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every slot is filled. */
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  /** Also takes letters. */
  letters?: boolean;
};

/** A field for a code that was sent. The device offers the code from a message, and a paste fills every slot. */
export function InputOTP({ maxLength, value, defaultValue = "", onValueChange, onComplete, disabled, invalid, autoFocus, letters, children, style, ...props }: InputOTPProps) {
  const [now, setValue] = useControlled(value, defaultValue, onValueChange);
  const [focused, setFocused] = useState(false);
  const field = useFieldControl({ ...props, disabled, invalid });
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <CodeContext.Provider value={{ value: now, focused, invalid: field.invalid, length: maxLength }}>
      <Box self="start" style={[field.disabled && { opacity: 0.5 }, style]} {...props}>
        <Box row align="center" gap={2} aria-hidden>
          {children}
        </Box>
        {/* One real field lies over the slots and takes the taps and the typing. */}
        <TextInput
          ref={input}
          value={now}
          onChangeText={(text) => {
            const next = text.replace(letters ? /[^a-z0-9]/gi : /\D/g, "").slice(0, maxLength);
            if (next === now) return;
            setValue(next);
            if (next.length === maxLength) onComplete?.(next);
          }}
          maxLength={maxLength}
          autoFocus={autoFocus}
          editable={!field.disabled}
          keyboardType={letters ? "default" : "number-pad"}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          caretHidden
          aria-label={field["aria-label"]}
          accessibilityHint={field.accessibilityHint}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, color: "transparent", opacity: 0.02, outlineStyle: "none" as "solid" }}
        />
      </Box>
    </CodeContext.Provider>
  );
}

export const InputOTPGroup = (props: BoxProps) => <Box row align="center" gap={2} {...props} />;

export function InputOTPSlot({ index, ...props }: BoxProps & { index: number }) {
  const { value, focused, invalid, length } = useContext(CodeContext);
  const colors = useColors();
  const active = focused && index === Math.min(value.length, length - 1);
  const blink = useLoop(active && !value[index], 1000, { back: true, rest: 1 });
  const caret = useAnimatedStyle(() => ({ opacity: blink.value }));
  const line = invalid ? "danger" : active ? "link" : "lineStrong";
  return (
    <Box align="center" justify="center" w={42} h={50} radius="control" bg="bg" border={line} style={active && { boxShadow: `inset 0 0 0 1px ${colors[line]}` }} {...props}>
      {value[index] ? (
        <Text variant="h3" weight="medium" allowFontScaling={false} role="none">
          {value[index]}
        </Text>
      ) : (
        active && <Animated.View style={[{ width: 1.5, height: 22, backgroundColor: colors.fg }, caret]} />
      )}
    </Box>
  );
}

export const InputOTPSeparator = (props: BoxProps) => <Box w={8} h={2} radius="full" bg="lineStrong" {...props} />;
