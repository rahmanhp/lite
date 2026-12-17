"use client";

import { Command as CommandPrimitive } from "cmdk";
import { CheckStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { menuItem, menuPanel } from "./overlay-styles";

export type ComboboxOption = { value: string; label: string };

export type ComboboxProps = {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Accessible name of the search field (use a visible Label with `id` and `aria-labelledby` when you can). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText: string;
  disabled?: boolean;
  className?: string;
};

/**
 * Figma `Web / Combobox`: a 36px search field that filters a Material/Overlay list as you type (Closed, Open,
 * No results). The chosen option shows a check; picking one fills the field with its label.
 */
export function Combobox({
  options,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  placeholder,
  emptyText,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: ComboboxProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = valueProp ?? uncontrolled;
  const selected = options.find((o) => o.value === value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(selected?.label ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // cmdk always marks its input expanded and pointing at its list; here the list only exists while open.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.setAttribute("aria-expanded", String(open));
    const listId = listRef.current?.id;
    if (open && listId) input.setAttribute("aria-controls", listId);
    else input.removeAttribute("aria-controls");
    if (ariaLabelledby) input.setAttribute("aria-labelledby", ariaLabelledby);
  });

  const choose = (next: string) => {
    const option = options.find((o) => o.value === next);
    setUncontrolled(next);
    onValueChange?.(next);
    setQuery(option?.label ?? "");
    setOpen(false);
  };

  return (
    <CommandPrimitive
      data-slot="combobox"
      label={ariaLabelledby ? undefined : ariaLabel}
      className={cn("w-full", className)} shouldFilter={!selected || query !== selected.label}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Anchor asChild>
          <div
            className={cn(
              "flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link",
              disabled && "pointer-events-none bg-muted",
            )}
          >
            <MagnifyingStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
            <CommandPrimitive.Input
              ref={inputRef}
              value={query}
              onValueChange={(next) => {
                setQuery(next);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
              }}
              placeholder={placeholder}
              disabled={disabled}
              className="h-full w-full min-w-0 bg-transparent text-small text-fg outline-none placeholder:text-fg-subtle disabled:text-fg-subtle"
            />
          </div>
        </PopoverPrimitive.Anchor>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            sideOffset={4}
            align="start"
            onOpenAutoFocus={(event) => event.preventDefault()}
            onInteractOutside={(event) => {
              if ((event.target as Element | null)?.closest("[data-slot=combobox]")) event.preventDefault();
            }}
            className={cn(menuPanel, "w-(--radix-popover-trigger-width) min-w-0")}
          >
            <CommandPrimitive.List ref={listRef} className="max-h-60 overflow-y-auto">
              <CommandPrimitive.Empty className="px-2 py-6 text-center text-small text-fg-muted">
                {emptyText}
              </CommandPrimitive.Empty>
              {options.map((option) => (
                <CommandPrimitive.Item
                  key={option.value}
                  value={option.label}
                  onSelect={() => choose(option.value)}
                  className={cn(menuItem, "justify-between")}
                >
                  {option.label}
                  {option.value === value && <CheckStrokeIcon aria-hidden="true" className="text-fg!" />}
                </CommandPrimitive.Item>
              ))}
            </CommandPrimitive.List>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </CommandPrimitive>
  );
}
