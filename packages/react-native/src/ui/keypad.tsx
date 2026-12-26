import { BackspaceStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { Shake } from "@/lib/shake";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { keypad: "Keypad", delete: "Delete", entered: "{count} of {length} digits entered", point: "Decimal point" };

export type KeypadProps = Omit<BoxProps, "children"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Digits in a code. Shows a dot for each one and stops there. Without it, any number can be typed. */
  length?: number;
  /** Called when the last digit of a code is in. */
  onComplete?: (value: string) => void;
  /** The code was wrong: the dots turn red and shake. Empty the value to try again. */
  invalid?: boolean;
  disabled?: boolean;
  /** Adds a decimal point in the free corner, for amounts. */
  decimal?: boolean;
  /** Your own key in the free corner, such as a Face ID or fingerprint button. */
  extraKey?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** Big number keys for a PIN or an amount. */
export function Keypad({ value: valueProp, defaultValue = "", onValueChange, length, onComplete, invalid = false, disabled = false, decimal = false, extraKey, labels, ...props }: KeypadProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [shakes, setShakes] = useState(0);
  const was = useRef(invalid);
  useEffect(() => {
    if (invalid && !was.current) setShakes((n) => n + 1);
    was.current = invalid;
  }, [invalid]);
  useAnnounce(length === undefined ? undefined : fill(l.entered, { count: value.length, length }));
  const add = (key: string) => {
    if (length !== undefined && value.length >= length) return;
    if (key === "." && (value === "" || value.includes("."))) return;
    // An amount has no zeros in front; a code can.
    const next = length === undefined && value === "0" && key !== "." ? key : value + key;
    setValue(next);
    if (length !== undefined && next.length === length) onComplete?.(next);
  };
  const key = (name: string, press: () => void, face?: ReactNode, label?: string, off = false) => (
    <Pressable key={name} flex align="center" justify="center" h={64} radius="full" pressedBg="muted" hitSlop={0} role="button" aria-label={label} disabled={disabled || off} onPress={press}>
      {face ?? (
        <Text variant="h2" weight="regular" tabular role="none">
          {name}
        </Text>
      )}
    </Pressable>
  );
  return (
    <Box gap={6} self="center" w="100%" role="group" aria-label={l.keypad} {...props} style={[{ maxWidth: 320 }, props.style]}>
      {length !== undefined && (
        <Shake count={shakes}>
          <Box row justify="center" gap={4} accessible aria-label={fill(l.entered, { count: value.length, length })}>
            {Array.from({ length }, (_, i) => {
              const on = i < value.length;
              return <Box key={i} size={14} radius="full" border={invalid ? "danger" : on ? "primary" : "lineStrong"} bg={on ? (invalid ? "danger" : "primary") : undefined} />;
            })}
          </Box>
        </Shake>
      )}
      <Box gap={2}>
        {["123", "456", "789"].map((row) => (
          <Box key={row} row gap={4}>
            {row.split("").map((digit) => key(digit, () => add(digit)))}
          </Box>
        ))}
        <Box row gap={4}>
          {decimal ? (
            key(".", () => add("."), undefined, l.point)
          ) : (
            <Box flex align="center" justify="center">
              {extraKey}
            </Box>
          )}
          {key("0", () => add("0"))}
          {key("delete", () => setValue(value.slice(0, -1)), <Icon as={BackspaceStrokeIcon} size={26} />, l.delete, value === "")}
        </Box>
      </Box>
    </Box>
  );
}
