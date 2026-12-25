"use client";

import { ClockStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { fieldAction, fieldBox, fieldSizes, type FieldSize } from "./input-utils";
import { floatingPanel } from "./overlay-styles";

const LABELS = { hour: "Hour", minute: "Minute", period: "AM or PM", am: "AM", pm: "PM", open: "Choose a time" };

type Parts = { hour: number | null; minute: number | null };

const parse = (value: string): Parts => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  return match ? { hour: Number(match[1]) % 24, minute: Number(match[2]) % 60 } : { hour: null, minute: null };
};
const two = (n: number) => String(n).padStart(2, "0");

type ColumnProps = { label: string; options: { value: number; text: string }[]; value: number | null; onPick: (value: number) => void };

/** One scrolling column of the panel. Tab reaches it once; the arrow keys choose. */
function Column({ label, options, value, onPick }: ColumnProps) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const at = options.findIndex((option) => option.value === value);
  useLayoutEffect(() => {
    const el = list.current;
    const row = el?.children[at] as HTMLElement | undefined;
    // Only the column scrolls, never the page behind it.
    if (el && row) el.scrollTop = row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
  }, [at]);
  return (
    <ul
      ref={list}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={at < 0 ? undefined : `${id}-${at}`}
      onKeyDown={(event) => {
        const last = options.length - 1;
        const next = { ArrowDown: at < last ? at + 1 : 0, ArrowUp: at > 0 ? at - 1 : last, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        onPick(options[next].value);
      }}
      className="relative h-48 w-14 overflow-y-auto overscroll-contain rounded-sm p-1 [scrollbar-width:none] focus-visible:-outline-offset-2"
    >
      {options.map((option, i) => (
        <li
          key={option.value}
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === at}
          onClick={() => onPick(option.value)}
          className={cn(
            "flex h-8 cursor-pointer items-center justify-center rounded-sm text-small tabular-nums transition-colors select-none",
            i === at ? "bg-primary text-primary-fg" : "text-fg hover:bg-muted",
          )}
        >
          {option.text}
        </li>
      ))}
    </ul>
  );
}

export type TimePickerProps = {
  /** 24-hour time, such as "14:30". Empty until hour and minute are both filled in. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 12-hour clock with AM and PM, or 24-hour. The value is 24-hour either way. */
  hour12?: boolean;
  /** Minutes between two options in the panel. People can type any minute. */
  step?: number;
  size?: FieldSize;
  /** Id of the hour field, for a Label with `htmlFor`. */
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  labels?: Partial<typeof LABELS>;
};

/**
 * A time to type or to choose. Hour, minute and AM or PM are parts of one field: typing moves on to the next part, the
 * up and down arrows change it, and the clock opens columns to choose from.
 */
export function TimePicker({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  hour12 = true,
  step = 5,
  size = "md",
  id,
  name,
  disabled = false,
  className,
  labels,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
}: TimePickerProps) {
  const l = { ...LABELS, ...labels };
  const [parts, setParts] = useState(() => parse(valueProp ?? defaultValue));
  const [afternoon, setAfternoon] = useState(() => (parts.hour ?? 0) >= 12);
  const [seen, setSeen] = useState(valueProp);
  const [open, setOpen] = useState(false);
  const hourField = useRef<HTMLInputElement>(null);
  const minuteField = useRef<HTMLInputElement>(null);
  const periodField = useRef<HTMLButtonElement>(null);
  const text = ({ hour, minute }: Parts) => (hour === null || minute === null ? "" : `${two(hour)}:${two(minute)}`);

  // The parent set another time.
  if (valueProp !== undefined && valueProp !== seen) {
    setSeen(valueProp);
    if (valueProp !== text(parts)) {
      const next = parse(valueProp);
      setParts(next);
      if (next.hour !== null) setAfternoon(next.hour >= 12);
    }
  }

  const change = (next: Parts) => {
    setParts(next);
    if (next.hour !== null) setAfternoon(next.hour >= 12);
    if (text(next) !== text(parts)) onValueChange?.(text(next));
  };
  const setPeriod = (pm: boolean) => {
    setAfternoon(pm);
    if (parts.hour !== null) change({ ...parts, hour: (parts.hour % 12) + (pm ? 12 : 0) });
  };
  /** From the hour on screen (1 to 12, or 0 to 23) to the 24-hour one. */
  const toHour = (shown: number) => (hour12 ? (shown % 12) + (afternoon ? 12 : 0) : shown);
  const shownHour = parts.hour === null ? null : hour12 ? parts.hour % 12 || 12 : parts.hour;

  const segment = (kind: "hour" | "minute", ref: RefObject<HTMLInputElement | null>, before: RefObject<HTMLElement | null> | null, after: RefObject<HTMLElement | null> | null) => (
    <Segment
      ref={ref}
      id={kind === "hour" ? id : undefined}
      label={l[kind]}
      min={kind === "hour" && hour12 ? 1 : 0}
      max={kind === "hour" ? (hour12 ? 12 : 23) : 59}
      value={kind === "hour" ? shownHour : parts.minute}
      disabled={disabled}
      invalid={invalid}
      describedBy={describedBy}
      onChange={(n) => change({ ...parts, [kind]: n === null || kind === "minute" ? n : toHour(n) })}
      onStep={(by) => {
        const now = parts[kind];
        const count = kind === "hour" ? 24 : 60;
        change({ ...parts, [kind]: now === null ? (kind === "hour" ? 9 : 0) : (now + by + count) % count });
      }}
      onBefore={() => before?.current?.focus()}
      onAfter={() => after?.current?.focus()}
    />
  );
  const hours = hour12 ? [12, ...Array.from({ length: 11 }, (_, i) => i + 1)] : Array.from({ length: 24 }, (_, i) => i);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <div
          role="group"
          data-slot="time-picker"
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          onMouseDown={(event) => {
            if (event.target !== event.currentTarget || disabled) return;
            event.preventDefault();
            hourField.current?.focus();
          }}
          className={cn(fieldBox, fieldSizes[size], "w-40 cursor-text gap-0.5 pr-1.5 pl-2.5", className)}
        >
          {segment("hour", hourField, null, minuteField)}
          <span aria-hidden="true" className="text-fg-muted">
            :
          </span>
          {segment("minute", minuteField, hourField, hour12 ? periodField : null)}
          {hour12 && (
            <button
              ref={periodField}
              type="button"
              disabled={disabled}
              onClick={() => setPeriod(!afternoon)}
              onKeyDown={(event) => {
                const key = event.key.toLowerCase();
                if (key === "a" || key === "p") setPeriod(key === "p");
                else if (key === "arrowup" || key === "arrowdown") setPeriod(!afternoon);
                else if (key === "arrowleft" || key === "backspace") minuteField.current?.focus();
                else return;
                event.preventDefault();
              }}
              className="cursor-pointer rounded-sm px-1 py-0.5 transition-colors hover:bg-muted focus-visible:bg-primary-subtle focus-visible:text-link focus-visible:outline-none disabled:pointer-events-none disabled:text-fg-subtle"
            >
              <span className="sr-only">{l.period}, </span>
              {afternoon ? l.pm : l.am}
            </button>
          )}
          <PopoverPrimitive.Trigger aria-label={l.open} disabled={disabled} className={cn(fieldAction, "ml-auto")}>
            <ClockStrokeIcon aria-hidden="true" />
          </PopoverPrimitive.Trigger>
          {name && <input type="hidden" name={name} value={text(parts)} />}
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={l.open}
          align="start"
          sideOffset={4}
          collisionPadding={16}
          className={cn(floatingPanel, "flex divide-x divide-line rounded-md p-1")}
        >
          <Column
            label={l.hour}
            options={hours.map((n) => ({ value: n, text: hour12 ? String(n) : two(n) }))}
            value={shownHour}
            onPick={(n) => change({ hour: toHour(n), minute: parts.minute ?? 0 })}
          />
          <Column
            label={l.minute}
            options={Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({ value: i * step, text: two(i * step) }))}
            value={parts.minute}
            onPick={(minute) => change({ hour: parts.hour ?? toHour(9), minute })}
          />
          {hour12 && (
            <Column
              label={l.period}
              options={[
                { value: 0, text: l.am },
                { value: 1, text: l.pm },
              ]}
              value={Number(afternoon)}
              onPick={(pm) => setPeriod(pm === 1)}
            />
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

type SegmentProps = {
  ref: RefObject<HTMLInputElement | null>;
  id?: string;
  label: string;
  min: number;
  max: number;
  value: number | null;
  disabled: boolean;
  invalid?: boolean | "true" | "false";
  describedBy?: string;
  onChange: (value: number | null) => void;
  onStep: (by: 1 | -1) => void;
  onBefore: () => void;
  onAfter: () => void;
};

/** Two digits that act like one key press: focus selects them and typing replaces them. */
function Segment({ ref, id, label, min, max, value, disabled, invalid, describedBy, onChange, onStep, onBefore, onAfter }: SegmentProps) {
  // The first digit while a second one can still follow ("1" could become 12).
  const [first, setFirst] = useState<string | null>(null);
  const onType = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(-2);
    if (digits === "") {
      setFirst(null);
      onChange(null);
      return;
    }
    const number = Number(digits);
    const fits = number >= min && number <= max;
    if (digits.length === 1 && number * 10 <= max) {
      setFirst(digits);
      if (fits) onChange(number);
      return;
    }
    setFirst(null);
    onChange(fits ? number : Math.max(min, Number(digits.slice(-1))));
    onAfter();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") onStep(1);
    else if (event.key === "ArrowDown") onStep(-1);
    else if (event.key === "ArrowLeft") onBefore();
    else if (event.key === "ArrowRight" || event.key === ":") onAfter();
    else if (event.key === "Backspace" && value === null && first === null) onBefore();
    else return;
    setFirst(null);
    event.preventDefault();
  };
  return (
    <input
      ref={ref}
      id={id}
      role="spinbutton"
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      aria-valuenow={value ?? undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      placeholder="--"
      disabled={disabled}
      value={first ?? (value === null ? "" : two(value))}
      onChange={(event) => onType(event.target.value)}
      onKeyDown={onKeyDown}
      onFocus={(event: FocusEvent<HTMLInputElement>) => event.target.select()}
      onBlur={() => setFirst(null)}
      className="w-[2.5ch] rounded-sm bg-transparent py-0.5 text-center tabular-nums outline-none selection:bg-primary-subtle selection:text-link placeholder:text-fg-subtle focus-visible:bg-primary-subtle focus-visible:text-link disabled:cursor-not-allowed disabled:text-fg-subtle"
    />
  );
}
