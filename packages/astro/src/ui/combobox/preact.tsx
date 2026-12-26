/** @jsxImportSource preact */
import { checkStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons";
import { useLayoutEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Popover as PopoverPrimitive } from "@/lib/primitives";
import { CommandEmpty, CommandOption, CommandOptions, CommandRoot, CommandSearch } from "../command/preact";
import { menuItem, menuPanel } from "../overlay-styles/overlay-styles";
import type { ComboboxOption } from "./combobox";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);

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
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // The list only exists while it is open.
  useLayoutEffect(() => {
    if (open && list.current) input.current?.setAttribute("aria-controls", list.current.id);
    else input.current?.removeAttribute("aria-controls");
  });

  const choose = (next: string) => {
    const option = options.find((o) => o.value === next);
    setUncontrolled(next);
    onValueChange?.(next);
    setQuery(option?.label ?? "");
    setOpen(false);
  };

  return (
    <CommandRoot
      data-slot="combobox"
      label={ariaLabelledby ? undefined : ariaLabel}
      className={cn("w-full", className)}
      shouldFilter={!selected || query !== selected.label}
    >
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Anchor asChild>
          <div
            className={cn(
              "flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link",
              disabled && "pointer-events-none bg-muted",
            )}
          >
            <MagnifyingStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
            <CommandSearch
              ref={input}
              value={query}
              aria-expanded={open}
              aria-labelledby={ariaLabelledby}
              onValueChange={(next) => {
                setQuery(next);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
                else if (event.key === "ArrowDown" && !open) setOpen(true);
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
            role={undefined}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onInteractOutside={(event) => {
              if ((event.target as Element | null)?.closest("[data-slot=combobox]") === input.current?.closest("[data-slot=combobox]")) event.preventDefault();
            }}
            className={cn(menuPanel, "w-(--radix-popover-trigger-width) min-w-0")}
          >
            <CommandOptions ref={list} className="max-h-60 overflow-y-auto">
              <CommandEmpty className="px-2 py-6">{emptyText}</CommandEmpty>
              {options.map((option) => (
                <CommandOption key={option.value} value={option.label} onSelect={() => choose(option.value)} className={cn(menuItem, "justify-between")}>
                  {option.label}
                  {option.value === value && <CheckStrokeIcon aria-hidden="true" className="text-fg!" />}
                </CommandOption>
              ))}
            </CommandOptions>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </CommandRoot>
  );
}
