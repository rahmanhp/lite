import { ClockStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { useControlled } from "@/lib/controlled";
import { FieldButton, type FieldButtonProps } from "@/lib/field-button";
import { Anchored } from "@/lib/overlay";
import type { ViewRef } from "@/lib/trigger";
import { Box } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { hour: "Hour", minute: "Minute", period: "AM or PM", am: "AM", pm: "PM", open: "Choose a time" };
const ROW = 44;
const HEIGHT = ROW * 5;

const parse = (value: string) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  return match ? { hour: Number(match[1]) % 24, minute: Number(match[2]) % 60 } : null;
};
const two = (n: number) => String(n).padStart(2, "0");

type ColumnProps = { label: string; options: { value: number; text: string }[]; value: number | null; onPick: (value: number) => void };

/** One scrolling column of the panel. It opens at what is chosen. */
function Column({ label, options, value, onPick }: ColumnProps) {
  const at = options.findIndex((option) => option.value === value);
  const [start] = useState(() => Math.max(0, Math.min(options.length * ROW - HEIGHT, at * ROW - (HEIGHT - ROW) / 2)));
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <ScrollView
      ref={list}
      role="radiogroup"
      aria-label={label}
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      contentOffset={{ x: 0, y: start }}
      onLayout={() => list.current?.scrollTo?.({ y: start, animated: false })}
      style={{ height: HEIGHT, width: 72 }}
      contentContainerStyle={{ paddingHorizontal: 4 }}
    >
      {options.map((option, i) => (
        <Pressable key={option.value} align="center" justify="center" h={ROW} radius="md" hitSlop={0} role="radio" aria-checked={i === at} bg={i === at ? "primary" : undefined} pressedBg={i === at ? "primaryHover" : "muted"} onPress={() => onPick(option.value)}>
          <Text tabular color={i === at ? "primaryFg" : "fg"}>
            {option.text}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export type TimePickerProps = Omit<FieldButtonProps, "children" | "onPress" | "open"> & {
  /** 24-hour time, such as "14:30". Empty until a time is chosen. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 12-hour clock with AM and PM, or 24-hour. The value is 24-hour either way. */
  hour12?: boolean;
  /** Minutes between two options. */
  step?: number;
  placeholder?: string;
  labels?: Partial<typeof LABELS>;
};

/** A time, chosen from columns with hours, minutes and AM or PM. */
export function TimePicker({ value: valueProp, defaultValue = "", onValueChange, hour12 = true, step = 5, placeholder, labels, ...props }: TimePickerProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const anchor = useRef<ViewRef>(null);
  const time = parse(value);
  const afternoon = (time?.hour ?? 9) >= 12;
  const change = (hour: number, minute: number) => setValue(`${two(hour)}:${two(minute)}`);
  /** From the hour on screen (1 to 12, or 0 to 23) to the 24-hour one. */
  const toHour = (shown: number) => (hour12 ? (shown % 12) + (afternoon ? 12 : 0) : shown);
  const text = time && (hour12 ? `${time.hour % 12 || 12}:${two(time.minute)} ${afternoon ? l.pm : l.am}` : value);
  const hours = hour12 ? [12, ...Array.from({ length: 11 }, (_, i) => i + 1)] : Array.from({ length: 24 }, (_, i) => i);
  return (
    <>
      <FieldButton ref={anchor} open={open} valueText={text ?? undefined} onPress={() => setOpen(true)} {...props}>
        <Icon as={ClockStrokeIcon} size={18} color="fgMuted" />
        <Box flex>
          <Text tabular truncate color={text ? "fg" : "fgSubtle"}>
            {text ?? placeholder ?? l.open}
          </Text>
        </Box>
      </FieldButton>
      <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} label={l.open} style={{ flexDirection: "row", paddingVertical: 4 }}>
        <Column label={l.hour} options={hours.map((n) => ({ value: n, text: hour12 ? String(n) : two(n) }))} value={time && (hour12 ? time.hour % 12 || 12 : time.hour)} onPick={(n) => change(toHour(n), time?.minute ?? 0)} />
        <Column label={l.minute} options={Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({ value: i * step, text: two(i * step) }))} value={time && time.minute} onPick={(minute) => change(time?.hour ?? 9, minute)} />
        {hour12 && (
          <Column
            label={l.period}
            options={[
              { value: 0, text: l.am },
              { value: 1, text: l.pm },
            ]}
            value={Number(afternoon)}
            onPick={(pm) => change(((time?.hour ?? 9) % 12) + pm * 12, time?.minute ?? 0)}
          />
        )}
      </Anchored>
    </>
  );
}
