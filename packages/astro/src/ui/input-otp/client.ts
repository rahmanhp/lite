import { behavior, control, emit, onReset } from "@/lib/browser/behavior";
import { otp } from "@/lib/browser/otp";

behavior("otp", (root) => {
  const input = root.querySelector("input")!;
  const field = otp(root, (value) => {
    emit(input, "value-change", value);
    if (value.length === input.maxLength) emit(input, "complete", value);
  });
  control(input, {
    value: {
      get: () => input.value,
      set: (value: string) => {
        input.value = value;
        field.draw();
      },
    },
  });
  const unreset = onReset(root, field.draw);
  return () => {
    field.stop();
    unreset();
  };
});
