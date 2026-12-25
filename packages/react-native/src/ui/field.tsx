import { WarningStrokeIcon } from "@liteds/icons-react-native";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { plain } from "@/lib/named";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Label, type LabelProps } from "./label";
import { Text, type TextProps } from "./text";

type FieldState = { label?: string; message?: string; invalid: boolean; disabled: boolean; setLabel: (text?: string) => void; setMessage: (text?: string) => void };
const FieldContext = createContext<FieldState | null>(null);

export type FieldProps = BoxProps & {
  /** The control turns red and the message shows a warning icon. */
  invalid?: boolean;
  disabled?: boolean;
};

/** A label, a control and a help or error message. The control in it takes the label as its name for screen readers. */
export function Field({ invalid = false, disabled = false, ...props }: FieldProps) {
  const [label, setLabel] = useState<string>();
  const [message, setMessage] = useState<string>();
  const value = useMemo(() => ({ label, message, invalid, disabled, setLabel, setMessage }), [label, message, invalid, disabled]);
  return (
    <FieldContext.Provider value={value}>
      <Box gap={1.5} {...props} />
    </FieldContext.Provider>
  );
}

export type ControlProps = { "aria-label"?: string; accessibilityHint?: string; disabled?: boolean | null; invalid?: boolean };
/** What a control takes from the Field around it, if there is one. Its own props win. */
export function useFieldControl(props: ControlProps) {
  const field = useContext(FieldContext);
  return {
    "aria-label": props["aria-label"] ?? field?.label,
    accessibilityHint: props.accessibilityHint ?? field?.message,
    disabled: props.disabled ?? field?.disabled ?? false,
    invalid: props.invalid ?? field?.invalid ?? false,
  };
}

export function FieldLabel({ children, ...props }: LabelProps) {
  const field = useContext(FieldContext);
  const text = plain(children);
  const setLabel = field?.setLabel;
  useEffect(() => {
    setLabel?.(text);
    return () => setLabel?.(undefined);
  }, [text, setLabel]);
  return (
    <Label disabled={field?.disabled} {...props}>
      {children}
    </Label>
  );
}

/** Around the control, as on the web. The control reads the field by itself, so this only holds it. */
export const FieldControl = ({ children }: { children: ReactNode }) => children;

export function FieldMessage({ children, ...props }: TextProps) {
  const field = useContext(FieldContext);
  const text = plain(children);
  const setMessage = field?.setMessage;
  useEffect(() => {
    setMessage?.(text);
    return () => setMessage?.(undefined);
  }, [text, setMessage]);
  const color = field?.invalid ? "danger" : "fgMuted";
  return (
    <Box row align="center" gap={1}>
      {field?.invalid && <Icon as={WarningStrokeIcon} size={14} color={color} />}
      <Text variant="caption" color={color} role={field?.invalid ? "alert" : undefined} aria-live={field?.invalid ? "polite" : undefined} {...props}>
        {children}
      </Text>
    </Box>
  );
}
