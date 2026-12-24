"use client";

import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { menuItemDisabled, menuPanel } from "./overlay-styles";

export type Model = {
  id: string;
  name: string;
  /** One short line on what the model is good at. */
  description?: string;
  /** A model outside the plan: shown, but it cannot be chosen. Say why in `description`. */
  disabled?: boolean;
};

const LABELS = { model: "Model" };

export type ModelPickerProps = Omit<ComponentProps<"button">, "value" | "children"> & {
  models: Model[];
  /** Id of the model in use. */
  value: string;
  onValueChange?: (id: string) => void;
  labels?: Partial<typeof LABELS>;
};

/**
 * Figma `Web / Model Picker`: a 32px ghost trigger with the model in use, and a 280px menu where each option has a
 * name and a line on what it is good at. A single choice list: arrows move, Enter chooses, Escape closes.
 */
export function ModelPicker({ models, value, onValueChange, labels, className, ...props }: ModelPickerProps) {
  const l = { ...LABELS, ...labels };
  const current = models.find((model) => model.id === value);
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="model-picker"
          aria-label={current ? `${l.model}, ${current.name}` : l.model}
          className={cn(
            "inline-flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-small font-medium text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-muted",
            className,
          )}
          {...props}
        >
          <span className="truncate">{current?.name ?? l.model}</span>
          <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted" />
        </button>
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          data-slot="model-picker-menu"
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className={cn(menuPanel, "w-70 rounded-lg p-2")}
        >
          <MenuPrimitive.RadioGroup value={value} onValueChange={onValueChange} aria-label={l.model}>
            {models.map((model) => (
              <MenuPrimitive.RadioItem
                key={model.id}
                value={model.id}
                disabled={model.disabled}
                textValue={model.name}
                className={cn(
                  "mb-0.5 flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 outline-none select-none last:mb-0 data-[highlighted]:bg-muted data-[state=checked]:bg-muted",
                  menuItemDisabled,
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-small font-medium text-fg">{model.name}</span>
                  {model.description && <span className="text-caption text-fg-muted">{model.description}</span>}
                </span>
                <MenuPrimitive.ItemIndicator>
                  <CheckStrokeIcon aria-hidden="true" className="size-4 text-link" />
                </MenuPrimitive.ItemIndicator>
              </MenuPrimitive.RadioItem>
            ))}
          </MenuPrimitive.RadioGroup>
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
