export type ComboboxOption = { value: string; label: string };
export type ComboboxProps = {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Accessible name of the search field (use a visible Label with `id` and `aria-labelledby` when you can). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText: string;
  disabled?: boolean;
  className?: string;
};
