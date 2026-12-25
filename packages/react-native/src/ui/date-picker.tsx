import { CalendarStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { useControlled } from "@/lib/controlled";
import { Anchored } from "@/lib/overlay";
import type { ViewRef } from "@/lib/trigger";
import { Box } from "./box";
import { Calendar, type CalendarProps, type DateRange } from "./calendar";
import { useFieldControl } from "./field";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

type Common = {
  "aria-label"?: string;
  /** Shown when nothing is picked. */
  placeholder: string;
  /** How a day is written in the field; the way of the device when left out. */
  format?: (date: Date) => string;
  disabled?: boolean;
  invalid?: boolean;
  /** More settings for the calendar, such as the days that can't be chosen. */
  calendar?: Pick<CalendarProps, "disabled" | "weekStartsOn" | "captionLayout" | "startMonth" | "endMonth" | "locale" | "labels">;
};
export type DatePickerProps =
  | (Common & { mode?: "single"; value?: Date; defaultValue?: Date; onValueChange?: (value: Date | undefined) => void })
  | (Common & { mode: "range"; value?: DateRange; defaultValue?: DateRange; onValueChange?: (value: DateRange | undefined) => void });

const short = (date: Date) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);

/** A field that opens a calendar, for one day or a range of days. */
export function DatePicker(props: DatePickerProps) {
  const { placeholder, format = short, calendar } = props;
  const [open, setOpen] = useState(false);
  const anchor = useRef<ViewRef>(null);
  const field = useFieldControl(props);
  const [value, setValue] = useControlled<Date | DateRange | undefined>(props.value, props.defaultValue, props.onValueChange as (value: Date | DateRange | undefined) => void);
  const range = props.mode === "range" ? (value as DateRange | undefined) : undefined;
  const single = props.mode === "range" ? undefined : (value as Date | undefined);
  const label = single ? format(single) : range?.from ? (range.to ? `${format(range.from)} – ${format(range.to)}` : format(range.from)) : undefined;
  return (
    <>
      <Pressable
        ref={anchor}
        row
        align="center"
        gap={2}
        h={44}
        px={3}
        radius="control"
        border={open ? "link" : field.invalid ? "danger" : "lineStrong"}
        bg={field.disabled ? "muted" : "bg"}
        aria-expanded={open}
        aria-label={field["aria-label"] ? `${field["aria-label"]}, ${label ?? placeholder}` : undefined}
        disabled={field.disabled}
        onPress={() => setOpen(true)}
      >
        <Icon as={CalendarStrokeIcon} size={18} color="fgMuted" />
        <Box flex>
          <Text truncate color={label ? "fg" : "fgSubtle"}>
            {label ?? placeholder}
          </Text>
        </Box>
      </Pressable>
      <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} label={field["aria-label"] ?? placeholder} style={{ padding: 12 }}>
        {props.mode === "range" ? (
          <Calendar {...calendar} mode="range" selected={range} defaultMonth={range?.from} onSelect={setValue} />
        ) : (
          <Calendar
            {...calendar}
            selected={single}
            defaultMonth={single}
            onSelect={(next) => {
              setValue(next);
              setOpen(false);
            }}
          />
        )}
      </Anchored>
    </>
  );
}
