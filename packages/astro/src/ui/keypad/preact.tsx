/** @jsxImportSource preact */
import { backspaceStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { fill } from "../input-utils/input-utils";
import { useControlled } from "../input-utils/preact";
import { KEYS, LABELS } from "./keypad";

const BackspaceStrokeIcon = createIcon(backspaceStrokeIcon);

export type KeypadProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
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
  /** Your own key in the free corner, such as a fingerprint button. */
  extraKey?: Content;
  labels?: Partial<typeof LABELS>;
};
/** Big number keys for a PIN or an amount, on a phone, a kiosk or a till. The keys of a real keyboard work as well. */
export function Keypad({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  length,
  onComplete,
  invalid = false,
  disabled = false,
  decimal = false,
  extraKey,
  labels,
  className,
  "aria-label": ariaLabel,
  onKeyDown,
  ...props
}: KeypadProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const add = (key: string) => {
    if (disabled || (length !== undefined && value.length >= length)) return;
    if (key === "." && (value === "" || value.includes("."))) return;
    // An amount has no zeros in front; a code can.
    const next = length === undefined && value === "0" && key !== "." ? key : value + key;
    setValue(next);
    if (length !== undefined && next.length === length) onComplete?.(next);
  };
  const remove = () => {
    if (!disabled && value !== "") setValue(value.slice(0, -1));
  };
  const key =
    "flex h-14 cursor-pointer touch-manipulation items-center justify-center rounded-full text-h3 font-regular text-fg tabular-nums transition select-none hover:bg-muted active:scale-95 active:bg-line disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6";

  return (
    <div
      role="group"
      data-slot="keypad"
      aria-label={ariaLabel ?? l.keypad}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
        if (/^\d$/.test(event.key)) add(event.key);
        else if (decimal && (event.key === "." || event.key === ",")) add(".");
        else if (event.key === "Backspace") remove();
        else return;
        event.preventDefault();
      }}
      className={cn("flex w-64 max-w-full flex-col gap-5", className)}
      {...props}
    >
      {length !== undefined && (
        <div className={cn("flex h-4 items-center justify-center gap-3.5", invalid && "animate-shake")}>
          <span id={`${id}-status`} role="status" className="sr-only">
            {fill(l.entered, { count: value.length, length })}
          </span>
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={cn(
                "size-3 rounded-full border transition duration-(--duration-spring-snappy) ease-spring-snappy",
                invalid ? "border-danger" : i < value.length ? "border-primary" : "border-line-strong",
                i < value.length && (invalid ? "scale-110 bg-danger" : "scale-110 bg-primary"),
              )}
            />
          ))}
        </div>
      )}
      <div className="grid grid-cols-3 gap-x-4 gap-y-2">
        {KEYS.map((digit) => (
          <button key={digit} type="button" disabled={disabled} onClick={() => add(digit)} className={key}>
            {digit}
          </button>
        ))}
        {decimal ? (
          <button type="button" aria-label={l.point} disabled={disabled} onClick={() => add(".")} className={key}>
            .
          </button>
        ) : (
          <span className="flex items-center justify-center">{extraKey}</span>
        )}
        <button type="button" disabled={disabled} onClick={() => add("0")} className={key}>
          0
        </button>
        <button type="button" aria-label={l.delete} disabled={disabled || value === ""} onClick={remove} className={key}>
          <BackspaceStrokeIcon aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
