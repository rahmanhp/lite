import { useCallback, useState } from "react";

/** A value the parent keeps (`value`), or that the component keeps itself (`defaultValue`). */
export function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void): [T, (next: T) => void] {
  const [own, setOwn] = useState(defaultValue);
  const set = useCallback(
    (next: T) => {
      setOwn(() => next);
      onChange?.(next);
    },
    [onChange],
  );
  return [value === undefined ? own : value, set];
}
