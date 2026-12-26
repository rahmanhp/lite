import { tick } from "svelte";

/**
 * Keeps the caret in place in a field that formats its text while people type. Call the returned function in
 * `oninput` with the number of characters that count before the caret; `counts` says which ones do, and `shown` gives
 * the formatted text.
 */
export function useCaret(field: () => HTMLInputElement | null, counts: (char: string) => boolean, shown: () => string) {
  return async (before: number) => {
    await tick();
    const input = field();
    if (!input) return;
    // The value may be the same as before, and then nothing takes out what was just typed.
    if (input.value !== shown()) input.value = shown();
    let left = before;
    let at = 0;
    while (left > 0 && at < input.value.length) {
      if (counts(input.value[at])) left -= 1;
      at += 1;
    }
    input.setSelectionRange(at, at);
  };
}
