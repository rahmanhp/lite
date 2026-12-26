/** @jsxImportSource preact */
import { heartSolidIcon, starSolidIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { fill } from "../input-utils/input-utils";
import { useControlled } from "../input-utils/preact";
import { LABELS, SIZES } from "./rating";

const StarSolidIcon = createIcon(starSolidIcon);
const HeartSolidIcon = createIcon(heartSolidIcon);

const ICONS = { star: StarSolidIcon, heart: HeartSolidIcon };
export type RatingProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  /** 0 means no rating yet. With `readOnly`, parts of a star show too, such as 4.3. */
  value?: number;
  defaultValue?: number;
  /** Called with 0 when people press the rating they already gave. */
  onValueChange?: (value: number) => void;
  max?: number;
  size?: keyof typeof SIZES;
  icon?: keyof typeof ICONS;
  /** Shows a score instead of asking for one. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Name of the form field. */
  name?: string;
  labels?: Partial<typeof LABELS>;
};
/** A score from 1 to 5. To give one it is a group of radio buttons; `readOnly` shows an average as a picture. */
export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  size = "md",
  icon = "star",
  readOnly = false,
  disabled = false,
  name,
  labels,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  ...props
}: RatingProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [hover, setHover] = useState(0);
  const Icon = ICONS[icon];
  const tone = icon === "star" ? "text-(--liteds-amber-400)" : "text-danger";
  const items = Array.from({ length: max }, (_, i) => i + 1);

  if (readOnly) {
    const text = fill(l.value, { value, max });
    return (
      <div
        role="img"
        data-slot="rating"
        aria-label={ariaLabel ? `${ariaLabel}, ${text}` : text}
        className={cn("inline-flex gap-0.5", className)}
        {...props}
      >
        {items.map((n) => (
          <span key={n} className={cn("relative block", SIZES[size])}>
            <Icon className="size-full text-line-strong" />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.min(1, Math.max(0, value - n + 1)) * 100}%` }}>
              <Icon className={cn(SIZES[size], "max-w-none", tone)} />
            </span>
          </span>
        ))}
      </div>
    );
  }

  const shown = hover || value;
  return (
    <div
      role="radiogroup"
      data-slot="rating"
      aria-label={labelledBy ? undefined : (ariaLabel ?? l.rating)}
      aria-labelledby={labelledBy}
      aria-disabled={disabled || undefined}
      onPointerLeave={() => setHover(0)}
      className={cn("inline-flex", disabled && "opacity-50", className)}
      {...props}
    >
      {items.map((n) => (
        <label
          key={n}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && !disabled) setHover(n);
          }}
          className={cn(
            "flex rounded-sm p-0.5 transition-transform active:scale-90 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
            size === "sm" && "p-1",
          )}
        >
          <input
            type="radio"
            name={name ?? `${id}-rating`}
            value={n}
            checked={value === n}
            disabled={disabled}
            aria-label={fill(l.item, { value: n, max })}
            onChange={() => setValue(n)}
            // A press on the rating that is already given takes it back.
            onClick={(event) => {
              if (value === n && event.detail > 0) {
                setValue(0);
                setHover(0);
              }
            }}
            className="sr-only"
          />
          <Icon
            // A new key plays the little spring again when the rating is given.
            key={value === n ? "on" : "off"}
            aria-hidden="true"
            className={cn(SIZES[size], "transition-colors", n <= shown ? tone : "text-line-strong", value === n && "animate-spring-in")}
          />
        </label>
      ))}
    </div>
  );
}
