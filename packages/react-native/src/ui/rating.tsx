import { HeartSolidIcon, StarSolidIcon } from "@liteds/icons-react-native";
import { primitives } from "@liteds/tokens-react-native";
import { useControlled } from "@/lib/controlled";
import { Enter } from "@/lib/enter";
import { fill } from "@/lib/fill";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";

const LABELS = { rating: "Rating", item: "{value} of {max}", value: "{value} out of {max}" };
const SIZES = { sm: 16, md: 24, lg: 34 } as const;
const ICONS = { star: StarSolidIcon, heart: HeartSolidIcon };

export type RatingProps = Omit<BoxProps, "size" | "children"> & {
  /** 0 means no rating yet. With `readOnly`, parts of a star show too, such as 4.3. */
  value?: number;
  defaultValue?: number;
  /** Called with 0 when people tap the rating they already gave. */
  onValueChange?: (value: number) => void;
  max?: number;
  size?: keyof typeof SIZES;
  icon?: keyof typeof ICONS;
  /** Shows a score instead of asking for one. */
  readOnly?: boolean;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** A score from 1 to 5. To give one it is a group of radio buttons; `readOnly` shows an average as a picture. */
export function Rating({ value: valueProp, defaultValue = 0, onValueChange, max = 5, size = "md", icon = "star", readOnly = false, disabled = false, labels, "aria-label": label, ...props }: RatingProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const glyph = ICONS[icon];
  const side = SIZES[size];
  const tone = icon === "star" ? primitives.amber400 : "danger";
  const items = Array.from({ length: max }, (_, i) => i + 1);
  if (readOnly) {
    const text = fill(l.value, { value, max });
    return (
      <Box row self="start" gap={0.5} accessible role="img" aria-label={label ? `${label}, ${text}` : text} {...props}>
        {items.map((n) => (
          <Box key={n} size={side}>
            <Icon as={glyph} size={side} color="lineStrong" />
            <Box h={side} style={{ position: "absolute", left: 0, overflow: "hidden", width: side * Math.min(1, Math.max(0, value - n + 1)) }}>
              <Icon as={glyph} size={side} color={tone} />
            </Box>
          </Box>
        ))}
      </Box>
    );
  }
  return (
    <Box row self="start" role="radiogroup" aria-label={label ?? l.rating} style={disabled && { opacity: 0.5 }} {...props}>
      {items.map((n) => (
        <Pressable key={n} align="center" justify="center" w={Math.max(36, side + 10)} h={44} hitSlop={0} role="radio" aria-checked={value === n} aria-label={fill(l.item, { value: n, max })} inert={disabled} onPress={() => setValue(value === n ? 0 : n)}>
          {/* A new key plays the little spring again when the rating is given. */}
          <Enter key={value === n ? "on" : "off"} pop={value === n} distance={0}>
            <Icon as={glyph} size={side} color={n <= value ? tone : "lineStrong"} />
          </Enter>
        </Pressable>
      ))}
    </Box>
  );
}
