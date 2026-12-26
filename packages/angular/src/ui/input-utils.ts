import { computed, signal, type Signal } from "@angular/core";
import { watchDrawn } from "@/lib/reactive";

/**
 * Shared parts of the input components (Number Input, Tag Input, Country Picker…): the field box, a value that can be
 * controlled or not, the caret in fields that format while people type, and arrow keys in a list of options.
 */
/** The Input box around a field with more than text in it: same border, hover, focus, error and disabled states. */
export const fieldBox =
  "flex w-full min-w-0 items-center rounded-md border border-line bg-bg text-fg transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]:focus-visible]:ring-danger has-[input:disabled]:border-line has-[input:disabled]:bg-muted";

/** Heights and type sizes of the Input: sm 32, md 36, lg 44. */
export const fieldSizes = { sm: "h-8 text-small", md: "h-9 text-small", lg: "h-11 text-body" } as const;

export type FieldSize = keyof typeof fieldSizes;

/**
 * For a field that formats or refuses what people type. Angular leaves the field alone while the text it should show stays
 * the same, so call the returned function in the `input` handler to put that text back.
 */
export const useShown = (field: Signal<HTMLInputElement | null>, shown: () => string) => () =>
  queueMicrotask(() => {
    const input = field();
    if (input && input.value !== shown()) input.value = shown();
  });

/** The bare text field inside the box. */
export const fieldText =
  "h-full w-full min-w-0 bg-transparent outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed disabled:text-fg-subtle";

/** A 24px icon button inside the box. */
export const fieldAction =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4";

/** Fills `{name}` places in a label: `fill("Remove {name}", { name: "Ayu" })`. */
export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));
}

/**
 * Keeps the caret in place in a field that formats its text while people type. Call the returned function in the
 * `input` handler with the number of characters that count before the caret; `counts` says which ones do.
 */
export function useCaret(field: Signal<HTMLInputElement | null>, counts: (char: string) => boolean) {
  return (before: number) =>
    queueMicrotask(() => {
      const input = field();
      if (!input) return;
      let left = before;
      let at = 0;
      while (left > 0 && at < input.value.length) {
        if (counts(input.value[at])) left -= 1;
        at += 1;
      }
      input.setSelectionRange(at, at);
    });
}

/**
 * The highlighted option of a list that is driven from a text field: arrow keys move it (and wrap), Enter picks it.
 * `onKeyDown` returns whether it used the key.
 */
export function useActiveOption(count: () => number, onPick: (index: number) => void, list: Signal<HTMLElement | null>) {
  const wanted = signal(0);
  const active = computed(() => (count() === 0 ? -1 : Math.min(wanted(), count() - 1)));
  const setActive = (index: number) => {
    wanted.set(index);
  };
  watchDrawn(active, () => list()?.querySelector("[data-highlighted]")?.scrollIntoView?.({ block: "nearest" }));
  const onKeyDown = (event: KeyboardEvent) => {
    const total = count();
    if (total === 0 || event.isComposing) return false;
    if (event.key === "ArrowDown") setActive((active() + 1) % total);
    else if (event.key === "ArrowUp") setActive((active() - 1 + total) % total);
    else if (event.key === "Enter") onPick(active());
    else return false;
    event.preventDefault();
    return true;
  };
  return { active, setActive, onKeyDown };
}
