/** @jsxImportSource preact */
import { type KeyboardEvent, type RefObject, useLayoutEffect, useReducer, useRef, useState } from "preact/compat";
import type { ComponentProps } from "@/lib/props";

/** Native input props that go straight to the field; the component owns the value, the type and the size. */
export type FieldInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "type" | "ref">;
/** A value kept by the parent (`value`) or by the component (`defaultValue`). */
export function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
}
/**
 * Keeps the caret in place in a field that formats its text while people type. Call the returned function in
 * `onChange` with the number of characters that count before the caret; `counts` says which ones do.
 */
export function useCaret(ref: RefObject<HTMLInputElement | null>, counts: (char: string) => boolean) {
  const wanted = useRef<number | null>(null);
  const [, render] = useReducer((n: number, _: void) => n + 1, 0);
  useLayoutEffect(() => {
    const input = ref.current;
    if (wanted.current === null || !input) return;
    let left = wanted.current;
    let at = 0;
    while (left > 0 && at < input.value.length) {
      if (counts(input.value[at])) left -= 1;
      at += 1;
    }
    wanted.current = null;
    input.setSelectionRange(at, at);
  });
  return (before: number) => {
    wanted.current = before;
    render();
  };
}
/**
 * The highlighted option of a list that is driven from a text field: arrow keys move it (and wrap), Enter picks it.
 * `onKeyDown` returns whether it used the key.
 */
export function useActiveOption(count: number, onPick: (index: number) => void, listRef: RefObject<HTMLElement | null>) {
  const [wanted, setActive] = useState(0);
  const active = count === 0 ? -1 : Math.min(wanted, count - 1);
  useLayoutEffect(() => {
    listRef.current?.querySelector("[data-highlighted]")?.scrollIntoView?.({ block: "nearest" });
  }, [active, listRef]);
  const onKeyDown = (event: KeyboardEvent) => {
    if (count === 0 || event.isComposing) return false;
    if (event.key === "ArrowDown") setActive((active + 1) % count);
    else if (event.key === "ArrowUp") setActive((active - 1 + count) % count);
    else if (event.key === "Enter") onPick(active);
    else return false;
    event.preventDefault();
    return true;
  };
  return { active, setActive, onKeyDown };
}
