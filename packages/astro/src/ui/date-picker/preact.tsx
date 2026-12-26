/** @jsxImportSource preact */
import { calendarStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import { Popover as PopoverPrimitive } from "@/lib/primitives";
import { Calendar } from "../calendar/preact";
import type { DateRange } from "../calendar/calendar";
import { type Common, defaultFormat, panelClass, triggerClass } from "./date-picker";

const CalendarStrokeIcon = createIcon(calendarStrokeIcon);

export type DatePickerProps =
  | (Common & { mode?: "single"; value?: Date; defaultValue?: Date; onValueChange?: (value: Date | undefined) => void })
  | (Common & {
      mode: "range";
      value?: DateRange;
      defaultValue?: DateRange;
      onValueChange?: (value: DateRange | undefined) => void;
    });
/** Figma `Web / Date Picker`: a 36px trigger with a calendar icon that opens a calendar; Single or Range. */
export function DatePicker(props: DatePickerProps) {
  const { placeholder, format: shown = defaultFormat, disabled, className } = props;
  const format = typeof shown === "function" ? shown : (date: Date) => new Intl.DateTimeFormat(undefined, shown).format(date);
  const [open, setOpen] = useState(false);
  const valueId = useId();
  const [single, setSingle] = useState<Date | undefined>(props.mode === "range" ? undefined : props.defaultValue);
  const [range, setRange] = useState<DateRange | undefined>(props.mode === "range" ? props.defaultValue : undefined);

  let label: Content = <span className="text-fg-muted">{placeholder}</span>;
  let calendar: Content;
  if (props.mode === "range") {
    const value = props.value ?? range;
    if (value?.from) label = value.to ? `${format(value.from)} – ${format(value.to)}` : format(value.from);
    calendar = (
      <Calendar
        mode="range"
        selected={value}
        defaultMonth={value?.from}
        onSelect={(next) => {
          setRange(next);
          props.onValueChange?.(next);
        }}
      />
    );
  } else {
    const value = props.value ?? single;
    if (value) label = format(value);
    calendar = (
      <Calendar
        mode="single"
        selected={value}
        defaultMonth={value}
        onSelect={(next) => {
          setSingle(next);
          props.onValueChange?.(next);
          setOpen(false);
        }}
      />
    );
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger
        data-slot="date-picker"
        aria-labelledby={props["aria-labelledby"] ? `${props["aria-labelledby"]} ${valueId}` : undefined}
        disabled={disabled}
        className={cn(triggerClass, className)}
      >
        <CalendarStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        {/* The name is the field name plus what is shown, so a spoken "click Due date" still matches. */}
        {props["aria-label"] && !props["aria-labelledby"] && <span className="sr-only">{props["aria-label"]}, </span>}
        <span id={valueId} className="truncate">
          {label}
        </span>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content sideOffset={4} align="start" className={panelClass}>
          {calendar}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
