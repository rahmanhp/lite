"use client";

import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useControlled } from "./input-utils";
import { menuItem, menuItemDisabled, menuPanel } from "./overlay-styles";

const LABELS = { clear: "Clear all" };

const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-small font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    on ? "border-link bg-primary-subtle text-link" : "border-line bg-bg text-fg hover:bg-muted",
  );

export type FilterChipsProps = ComponentProps<"div"> & {
  /** Names the group, such as "Filter tasks". */
  "aria-label": string;
  /** Shows Clear all when set. Set it only while a filter is on. */
  onClear?: () => void;
  /** Keep the chips in one row that scrolls sideways, as on a phone. */
  scroll?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** A row of filters over a list. Each chip is on or off, or opens a menu with several values. */
export function FilterChips({ onClear, scroll = false, labels, className, children, ...props }: FilterChipsProps) {
  const l = { ...LABELS, ...labels };
  return (
    <div
      role="group"
      data-slot="filter-chips"
      className={cn(
        "flex w-full items-center gap-2",
        // Room for the focus ring, which a scrolling box would cut off.
        scroll ? "-m-1 overflow-x-auto p-1 [scrollbar-width:none]" : "flex-wrap",
        className,
      )}
      {...props}
    >
      {children}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="h-8 shrink-0 animate-fade-in cursor-pointer rounded-full px-2 text-small font-medium text-link hover:underline"
        >
          {l.clear}
        </button>
      )}
    </div>
  );
}

export type FilterChipProps = Omit<ComponentProps<"button">, "onChange"> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** How many results the filter gives. */
  count?: number;
  /** Shown while the chip is off; the check takes its place. */
  icon?: ReactNode;
};

/** One filter that is on or off. The check slides in, so on and off differ by more than color. */
export function FilterChip({ pressed: pressedProp, defaultPressed = false, onPressedChange, count, icon, className, children, onClick, ...props }: FilterChipProps) {
  const [pressed, setPressed] = useControlled(pressedProp, defaultPressed, onPressedChange);
  return (
    <button
      type="button"
      data-slot="filter-chip"
      aria-pressed={pressed}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setPressed(!pressed);
      }}
      className={cn(chip(pressed), className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex overflow-hidden transition-[width,margin] duration-(--duration-spring-snappy) ease-spring-snappy",
          pressed || icon ? "mr-1.5 -ml-0.5 w-4" : "w-0",
        )}
      >
        {pressed ? <CheckStrokeIcon className="animate-spring-in" /> : icon}
      </span>
      {children}
      {count !== undefined && <span className={cn("ml-1.5 font-regular tabular-nums", !pressed && "text-fg-muted")}>{count}</span>}
    </button>
  );
}

export type FilterChipMenuProps = Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children"> & {
  /** What the values are, such as "Status". */
  label: string;
  options: { value: string; label: string }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

/** One filter with several values in a menu. The chip shows the value, or how many are on. */
export function FilterChipMenu({ label, options, value: valueProp, defaultValue = [], onValueChange, className, ...props }: FilterChipMenuProps) {
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const on = options.filter((option) => value.includes(option.value));
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger data-slot="filter-chip-menu" className={cn(chip(on.length > 0), "gap-1.5 pr-2.5 data-[state=open]:border-link", className)} {...props}>
        {label}
        {on.length > 0 && <span className="max-w-40 truncate font-regular">{on.length === 1 ? on[0].label : on.length}</span>}
        <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5!" />
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content align="start" sideOffset={4} collisionPadding={16} className={menuPanel}>
          {options.map((option) => (
            <MenuPrimitive.CheckboxItem
              key={option.value}
              checked={value.includes(option.value)}
              // The menu stays open, so people can choose more than one.
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={(checked) =>
                setValue(options.map((other) => other.value).filter((other) => (other === option.value ? checked === true : value.includes(other))))
              }
              className={cn(menuItem, menuItemDisabled, "pr-8")}
            >
              {option.label}
              <MenuPrimitive.ItemIndicator className="absolute right-2 flex">
                <CheckStrokeIcon aria-hidden="true" className="text-fg!" />
              </MenuPrimitive.ItemIndicator>
            </MenuPrimitive.CheckboxItem>
          ))}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
