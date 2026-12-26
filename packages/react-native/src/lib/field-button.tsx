import type { ReactNode, Ref } from "react";
import { InputBox, type InputSize } from "@/components/ui/input";
import { Pressable, type PressableProps } from "@/components/ui/pressable";
import { useFieldControl } from "@/components/ui/field";
import type { ViewRef } from "./trigger";

export type FieldButtonProps = Omit<PressableProps, "children" | "size" | "aria-invalid"> & {
  ref?: Ref<ViewRef>;
  size?: InputSize;
  invalid?: boolean;
  /** The panel is open. */
  open?: boolean;
  /** What is chosen, for screen readers. */
  valueText?: string;
  children: ReactNode;
};

/** A field that opens a panel instead of the keyboard. It looks like an Input, and takes its name from a Field. */
export function FieldButton({ size = "md", open = false, invalid, valueText, children, style, ...props }: FieldButtonProps) {
  const field = useFieldControl({ ...props, invalid });
  return (
    <Pressable role="combobox" hitSlop={0} aria-expanded={open} {...props} aria-label={field["aria-label"]} accessibilityHint={field.accessibilityHint} accessibilityValue={{ text: valueText }} inert={field.disabled} style={style}>
      <InputBox size={size} focused={open} invalid={field.invalid} disabled={field.disabled}>
        {children}
      </InputBox>
    </Pressable>
  );
}
