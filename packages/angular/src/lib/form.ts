import { type ModelSignal, type Signal, computed, inject, signal } from "@angular/core";
import { NgControl } from "@angular/forms";
import { hostElement, watch } from "./reactive";

/**
 * Lets `formControl`, `formControlName` and `ngModel` work on a component, next to `[(value)]`. Returns whether the
 * field is disabled, by its own input or by the form.
 */
export function formControl<T>(value: ModelSignal<T>, disabled?: Signal<boolean>): Signal<boolean> {
  const element = hostElement();
  const byForm = signal(false);
  const control = inject(NgControl, { optional: true, self: true });
  if (control) {
    let changed: (value: T) => void = () => {};
    let written: T | undefined;
    control.valueAccessor = {
      writeValue: (next: T) => value.set((written = next)),
      registerOnChange: (run: (value: T) => void) => (changed = run),
      registerOnTouched: (run: () => void) => element.addEventListener("focusout", run),
      setDisabledState: (next: boolean) => byForm.set(next),
    };
    watch(value, (next) => {
      if (!Object.is(next, written)) changed(next);
      written = undefined;
    });
  }
  return computed(() => byForm() || Boolean(disabled?.()));
}
