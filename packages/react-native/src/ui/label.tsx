import type { ReactNode } from "react";
import { Text, type TextProps } from "./text";

export type LabelProps = TextProps & {
  /** Adds a red asterisk. */
  required?: boolean;
  /** Muted text after the label, such as "(optional)". */
  hint?: ReactNode;
  disabled?: boolean;
};

export function Label({ required, hint, disabled, children, style, ...props }: LabelProps) {
  return (
    <Text variant="small" weight="medium" style={[disabled && { opacity: 0.5 }, style]} {...props}>
      {children}
      {required && <Text color="danger"> *</Text>}
      {hint && (
        <Text weight="regular" color="fgMuted">
          {" "}
          {hint}
        </Text>
      )}
    </Text>
  );
}
