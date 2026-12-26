import { createContext } from "@/lib/context";
import type { FieldState } from "./field";

const FieldContext = createContext<FieldState | null>(null);
export const provideField = FieldContext.provide;
export function useField() {
  const field = FieldContext.use();
  if (!field) throw new Error("Field parts must be used inside <Field>.");
  return field;
}
