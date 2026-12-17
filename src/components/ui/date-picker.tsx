"use client";

import { CalendarStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useState, type ReactNode } from "react";
import type { DateRange } from "react-day-picker";
import { cn } from "@/lib/cn";
import { Calendar } from "./calendar";

type Common = {
  /** Accessible name of the trigger. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Shown when nothing is picked. */
  placeholder: string;
  /** Formats the picked value for the trigger; defaults to the reader's locale. */
  format?: (date: Date) => string;
  disabled?: boolean;
  className?: string;
};

export type DatePickerProps =
  | (Common & { mode?: "single"; value?: Date; defaultValue?: Date; onValueChange?: (value: Date | undefined) => void })
  | (Common & {
      mode: "range";
      value?: DateRange;
      defaultValue?: DateRange;
      onValueChange?: (value: DateRange | undefined) => void;
    });

const defaultFormat = (date: Date) =>
  new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);

const triggerClass =
  "flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-small text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle data-[state=open]:border-link";

const panelClass =
  "z-50 rounded-lg border border-line bg-bg p-3 shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out";

/** Figma `Web / Date Picker`: a 36px trigger with a calendar icon that opens a calendar; Single or Range. */
export function DatePicker(props: DatePickerProps) {
  const { placeholder, format = defaultFormat, disabled, className } = props;
  const [open, setOpen] = useState(false);
  const valueId = useId();
  const [single, setSingle] = useState<Date | undefined>(props.mode === "range" ? undefined : props.defaultValue);
  const [range, setRange] = useState<DateRange | undefined>(props.mode === "range" ? props.defaultValue : undefined);

  let label: ReactNode = <span className="text-fg-muted">{placeholder}</span>;
  let calendar: ReactNode;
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
