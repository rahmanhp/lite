import { inject, type InjectionKey, type Ref } from "vue";

export type FieldState = { id: string; messageId: string; invalid: boolean; disabled: boolean };

export const FieldContext: InjectionKey<Readonly<Ref<FieldState>>> = Symbol("FieldContext");

export function useField() {
  const field = inject(FieldContext, null);
  if (!field) throw new Error("Field parts must be used inside <Field>.");
  return field;
}
