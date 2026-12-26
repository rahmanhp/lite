import { CancelStrokeIcon, CheckStrokeIcon, PencilStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { TYPE, type FontWeight, type TextVariant } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Pressable } from "./pressable";
import { Spinner } from "./spinner";
import { Text } from "./text";

const LABELS = { edit: "Edit {name}", save: "Save", cancel: "Cancel", saving: "Saving", error: "Your change was not saved. Try again." };

export type InlineEditProps = Omit<BoxProps, "children"> & {
  /** What the text is, such as "Project name". Names the button and the field. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Called with the new text. While a promise runs the field waits; if it fails, the field stays open. */
  onSave?: (value: string) => void | Promise<unknown>;
  /** Shown while there is no text. */
  placeholder?: string;
  /** An empty text is not saved: the old one comes back. */
  required?: boolean;
  disabled?: boolean;
  /** The type style of the text, the same while it is edited. */
  variant?: TextVariant;
  weight?: FontWeight;
  labels?: Partial<typeof LABELS>;
};

/** Text that turns into a field when people tap it. The done key or a tap elsewhere saves; Cancel brings the old text back. */
export function InlineEdit({ label, value: valueProp, defaultValue = "", onSave, placeholder, required = false, disabled = false, variant = "body", weight, labels, ...props }: InlineEditProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const close = () => {
    setDraft(null);
    setStatus("idle");
  };
  const save = async () => {
    if (draft === null || status === "saving") return;
    const next = draft.trim();
    if (next === value || (required && next === "")) return close();
    try {
      const result = onSave?.(next);
      if (result instanceof Promise) {
        setStatus("saving");
        await result;
      }
      setValue(next);
      close();
    } catch {
      setStatus("error");
    }
  };
  return (
    <Box gap={1} {...props}>
      {draft !== null ? (
        <Input
          autoFocus
          selectTextOnFocus
          aria-label={label}
          invalid={status === "error"}
          editable={status !== "saving"}
          returnKeyType="done"
          value={draft}
          placeholder={placeholder}
          onValueChange={setDraft}
          onSubmitEditing={() => void save()}
          onBlur={() => void save()}
          style={{ marginHorizontal: -8, paddingHorizontal: 8 }}
          inputStyle={{ fontSize: TYPE[variant].fontSize }}
          trailing={
            status === "saving" ? (
              <Spinner size={18} label={l.saving} />
            ) : (
              <Box row mr={-1}>
                {/* Pressing in, not out: the field loses its focus (and saves) before a full tap is over. */}
                <IconButton size="sm" color="fgMuted" aria-label={l.cancel} onPressIn={close} onPress={close}>
                  <CancelStrokeIcon />
                </IconButton>
                <IconButton size="sm" color="link" aria-label={l.save} onPress={() => void save()}>
                  <CheckStrokeIcon />
                </IconButton>
              </Box>
            )
          }
        />
      ) : (
        <Pressable row self="start" align="center" gap={2} mx={-2} px={2} radius="md" pressedBg="muted" hitSlop={0} inert={disabled} aria-label={`${fill(l.edit, { name: label })}, ${value || placeholder || ""}`} onPress={() => setDraft(value)} style={{ minHeight: 44 }}>
          <Text variant={variant} weight={weight} role="none" truncate color={value ? "fg" : "fgMuted"}>
            {value || placeholder}
          </Text>
          {!disabled && <Icon as={PencilStrokeIcon} size={16} color="fgMuted" />}
        </Pressable>
      )}
      {status === "error" && (
        <Text variant="caption" color="danger" role="alert">
          {l.error}
        </Text>
      )}
    </Box>
  );
}
