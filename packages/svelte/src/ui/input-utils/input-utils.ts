import type { HTMLInputAttributes } from "svelte/elements";

/**
 * Shared parts of the input components (Number Input, Tag Input, Country Picker…): the field box, the caret in fields that format while people type, and arrow keys in a list of options.
 */
/** The Input box around a field with more than text in it: same border, hover, focus, error and disabled states. */
export const fieldBox =
  "flex w-full min-w-0 items-center rounded-md border border-line bg-bg text-fg transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]:focus-visible]:ring-danger has-[input:disabled]:border-line has-[input:disabled]:bg-muted";

/** Heights and type sizes of the Input: sm 32, md 36, lg 44. */
export const fieldSizes = { sm: "h-8 text-small", md: "h-9 text-small", lg: "h-11 text-body" } as const;

export type FieldSize = keyof typeof fieldSizes;

/** Native input props that go straight to the field; the component owns the value, the type and the size. */
export type FieldInputProps = Omit<HTMLInputAttributes, "value" | "defaultValue" | "onchange" | "size" | "type" | "ref">;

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
