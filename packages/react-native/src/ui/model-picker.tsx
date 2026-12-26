import { ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { menuPanel, MenuRow } from "@/lib/menu";
import { Anchored } from "@/lib/overlay";
import type { ViewRef } from "@/lib/trigger";
import { Box } from "./box";
import { Icon } from "./icon";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

export type Model = {
  id: string;
  name: string;
  /** One short line on what the model is good at. */
  description?: string;
  /** A model outside the plan: shown, but it can't be chosen. Say why in `description`. */
  disabled?: boolean;
};
const LABELS = { model: "Model" };

export type ModelPickerProps = Omit<PressableProps, "children"> & {
  models: Model[];
  /** Id of the model in use. */
  value: string;
  onValueChange?: (id: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** The model in use, and a menu with what each one is good at. */
export function ModelPicker({ models, value, onValueChange, labels, ...props }: ModelPickerProps) {
  const l = { ...LABELS, ...labels };
  const current = models.find((model) => model.id === value);
  const anchor = useRef<ViewRef>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable ref={anchor} row align="center" self="start" gap={1} h={36} px={2.5} radius="md" pressedBg="muted" bg={open ? "muted" : undefined} aria-expanded={open} aria-label={current ? `${l.model}, ${current.name}` : l.model} onPress={() => setOpen(true)} {...props}>
        <Text variant="small" weight="medium" truncate>
          {current?.name ?? l.model}
        </Text>
        <Icon as={ChevronDownStrokeIcon} size={14} color="fgMuted" />
      </Pressable>
      <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} sideOffset={8} width={290} role="menu" label={l.model} style={menuPanel}>
        {models.map((model) => (
          <MenuRow
            key={model.id}
            role="radio"
            aria-checked={model.id === value}
            selected={model.id === value}
            disabled={model.disabled}
            onPress={() => {
              onValueChange?.(model.id);
              setOpen(false);
            }}
          >
            <Box flex gap={0.5}>
              <Text variant="small" weight="medium">
                {model.name}
              </Text>
              {model.description && (
                <Text variant="caption" color="fgMuted">
                  {model.description}
                </Text>
              )}
            </Box>
          </MenuRow>
        ))}
      </Anchored>
    </>
  );
}
