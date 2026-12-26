/** @jsxImportSource preact */
import { warningStrokeIcon } from "@liteds/icons";
import { createContext, useContext } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { Label, type LabelProps } from "../label/preact";
import type { FieldState } from "./field";

const WarningStrokeIcon = createIcon(warningStrokeIcon);

const FieldContext = createContext<FieldState | null>(null);
function useField() {
  const field = useContext(FieldContext);
  if (!field) throw new Error("Field parts must be used inside <Field>.");
  return field;
}
export type FieldProps = ComponentProps<"div"> & {
  /** Error state: the control gets `aria-invalid` and the message turns `danger` with a warning icon. */
  invalid?: boolean;
  disabled?: boolean;
};
/** Figma `Web / Field`: Label, control and help or error message, 6px apart. Wires ids and ARIA for you. */
export function Field({ className, invalid = false, disabled = false, id, ...props }: FieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldContext.Provider value={{ id: fieldId, messageId: `${fieldId}-message`, invalid, disabled }}>
      <div
        data-slot="field"
        data-disabled={disabled || undefined}
        className={cn("group flex flex-col gap-1.5", className)}
        {...props}
      />
    </FieldContext.Provider>
  );
}
export function FieldLabel(props: LabelProps) {
  const { id } = useField();
  return <Label htmlFor={id} {...props} />;
}
/** Wraps the control (Input, Textarea, a Select trigger…) and passes it the field's id, state and description. */
export function FieldControl(props: ComponentProps<typeof Slot.Root>) {
  const { id, messageId, invalid, disabled } = useField();
  // `disabled` is not an HTMLElement attribute in the Slot's types, but every form control takes it.
  const state: Record<string, unknown> = { "aria-invalid": invalid || undefined, disabled: disabled || undefined };
  return <Slot.Root id={id} aria-describedby={messageId} {...state} {...props} />;
}
export function FieldMessage({ className, children, ...props }: ComponentProps<"p">) {
  const { messageId, invalid } = useField();
  return (
    <p
      id={messageId}
      data-slot="field-message"
      className={cn(
        "flex items-center gap-1 text-caption [&_svg]:size-3.5 [&_svg]:shrink-0",
        invalid ? "text-danger" : "text-fg-muted",
        className,
      )}
      {...props}
    >
      {invalid && <WarningStrokeIcon aria-hidden="true" />}
      {children}
    </p>
  );
}
