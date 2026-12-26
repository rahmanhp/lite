import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useMoving } from "@/lib/motion";
import { TYPE } from "@/lib/theme";
import { Box } from "./box";
import { Text, type TextProps } from "./text";

export type RollingNumberProps = Omit<TextProps, "children"> & {
  value: number;
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ notation: "compact" }`… */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
};
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A number whose digits roll to the new value when it changes. Screen readers get the number as plain text. */
export function RollingNumber({ value, format, locale = "en-US", prefix = "", suffix = "", variant = "body", style, ...look }: RollingNumberProps) {
  const text = `${prefix}${new Intl.NumberFormat(locale, format).format(value)}${suffix}`;
  const height = TYPE[variant].lineHeight;
  const props = { ...look, variant, tabular: true, role: "none", allowFontScaling: false } as const;
  const characters = text.split("");
  return (
    <Box row self="start" accessible aria-label={text} style={style as object}>
      {characters.map((character, i) => {
        // Counted from the end, so the digits keep their place when the number gets longer.
        const key = characters.length - i;
        return /\d/.test(character) ? (
          <Digit key={key} digit={Number(character)} height={height} look={props} />
        ) : (
          <Text key={`${key}${character}`} {...props}>
            {character}
          </Text>
        );
      })}
    </Box>
  );
}

function Digit({ digit, height, look }: { digit: number; height: number; look: Omit<TextProps, "children"> }) {
  const at = useMoving(digit, "slowest");
  const roll = useAnimatedStyle(() => ({ transform: [{ translateY: -at.value * height }] }));
  return (
    <View aria-hidden style={{ height, overflow: "hidden" }}>
      <Animated.View style={roll}>
        {DIGITS.map((one) => (
          <Text key={one} {...look} style={{ height }}>
            {one}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}
