/** @jsxImportSource preact */
import { minusStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { fieldBox, type FieldSize, fieldSizes, fieldText } from "../input-utils/input-utils";
import { type FieldInputProps, useControlled } from "../input-utils/preact";
import { decimals, HOLD_DELAY, HOLD_EVERY, LABELS } from "./number-input";

const MinusStrokeIcon = createIcon(minusStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);

export type NumberInputProps = Omit<FieldInputProps, "min" | "max" | "step"> & {
  value?: number | null;
  defaultValue?: number | null;
  /** `null` when the field is empty. */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** How much a button or an arrow key adds. Page Up and Page Down add ten steps. */
  step?: number;
  size?: FieldSize;
  /** A unit after the number, such as "kg". */
  suffix?: string;
  labels?: Partial<typeof LABELS>;
};
/**
 * A number with buttons to change it one step at a time. Hold a button to keep going; the arrow keys, Page Up, Page
 * Down, Home and End work too. The number is kept between `min` and `max` when the field loses focus.
 */
export function NumberInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  size = "md",
  suffix,
  labels,
  className,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const release = () => clearTimeout(timer.current);
  useEffect(() => release, []);

  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const commit = (next: number | null) => {
    latest.current = next;
    setDraft(null);
    if (next !== value) setValue(next);
  };
  const add = (steps: number) => {
    const now = latest.current;
    // From an empty field, the first step lands on the lowest number (or on 0).
    const next = now === null ? clamp(0) : clamp(now + steps * step);
    const places = Math.max(decimals(step), decimals(now ?? 0));
    const rounded = Number(next.toFixed(places));
    latest.current = rounded;
    setDraft(null);
    setValue(rounded);
    return rounded;
  };
  const hold = (steps: number) => {
    release();
    const again = (delay: number) => {
      timer.current = setTimeout(() => {
        const next = add(steps);
        if (next > min && next < max) again(HOLD_EVERY);
      }, delay);
    };
    add(steps);
    again(HOLD_DELAY);
    window.addEventListener("pointerup", release, { once: true });
    window.addEventListener("pointercancel", release, { once: true });
  };

  const stepper = (steps: 1 | -1) => {
    const end = value !== null && (steps < 0 ? value <= min : value >= max);
    return (
      <button
        type="button"
        // The arrow keys do the same from the field, so the buttons stay out of the Tab order.
        tabIndex={-1}
        aria-label={steps < 0 ? l.decrease : l.increase}
        disabled={disabled || readOnly || end}
        onPointerDown={(event) => {
          if (event.button === 0) hold(steps);
        }}
        // A press without a pointer: screen readers and voice control.
        onClick={(event) => {
          if (event.detail === 0) add(steps);
        }}
        className={cn(
          "flex h-full shrink-0 cursor-pointer touch-manipulation items-center justify-center text-fg-muted transition-colors select-none hover:bg-muted hover:text-fg active:bg-line disabled:pointer-events-none disabled:text-fg-subtle [&_svg]:size-4",
          size === "sm" ? "w-8" : size === "md" ? "w-9" : "w-11",
          steps < 0 ? "rounded-l-md border-r border-line" : "rounded-r-md border-l border-line",
        )}
      >
        {steps < 0 ? <MinusStrokeIcon aria-hidden="true" /> : <PlusStrokeIcon aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div data-slot="number-input" className={cn(fieldBox, fieldSizes[size], className)}>
      {stepper(-1)}
      <input
        role="spinbutton"
        inputMode={step % 1 === 0 && min >= 0 ? "numeric" : "decimal"}
        autoComplete="off"
        value={draft ?? value ?? ""}
        disabled={disabled}
        readOnly={readOnly}
        aria-valuenow={value ?? undefined}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={suffix && value !== null ? `${value} ${suffix}` : undefined}
        onChange={(event) => {
          const text = event.currentTarget.value.replace(",", ".");
          if (!/^-?\d*\.?\d*$/.test(text)) return;
          setDraft(text);
          const number = text === "" ? null : Number(text);
          if (number === null || (!Number.isNaN(number) && text !== "-" && text !== ".")) setValue(number);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (draft !== null) commit(value === null ? null : clamp(value));
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || disabled || readOnly) return;
          if (event.key === "ArrowUp") add(1);
          else if (event.key === "ArrowDown") add(-1);
          else if (event.key === "PageUp") add(10);
          else if (event.key === "PageDown") add(-10);
          else if (event.key === "Home" && Number.isFinite(min)) commit(min);
          else if (event.key === "End" && Number.isFinite(max)) commit(max);
          else return;
          event.preventDefault();
        }}
        className={cn(fieldText, "px-2 text-center tabular-nums")}
        {...props}
      />
      {suffix && (
        <span aria-hidden="true" className="shrink-0 pr-3 text-fg-muted">
          {suffix}
        </span>
      )}
      {stepper(1)}
    </div>
  );
}
