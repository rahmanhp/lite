import type { HTMLAttributes } from "svelte/elements";
import { createContext } from "@/lib/context";

export type FieldState = { id: string; messageId: string; invalid: boolean; disabled: boolean };

export const FieldContext = createContext<FieldState | null>(null);

/** The state of the field around this part, as a function, so that it stays up to date. */
export function useField() {
  const fieldOf = FieldContext.get();
  if (!fieldOf()) throw new Error("Field parts must be used inside <Field>.");
  return fieldOf as () => FieldState;
}

export type FieldProps = HTMLAttributes<HTMLDivElement> & {
  /** Error state: the control gets `aria-invalid` and the message turns `danger` with a warning icon. */
  invalid?: boolean;
  disabled?: boolean;
};
