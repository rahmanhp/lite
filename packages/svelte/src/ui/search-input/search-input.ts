import type { FieldInputProps, FieldSize } from "../input-utils";

export const LABELS = { clear: "Clear search", loading: "Searching" };

export type SearchInputProps = FieldInputProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called by Enter. */
  onSearch?: (value: string) => void;
  size?: FieldSize;
  /** Turns the icon into a spinner while results load. */
  loading?: boolean;
  /** One key that moves the focus here from anywhere on the page, such as "/". Shown at the end while the field is empty. */
  shortcut?: string;
  labels?: Partial<typeof LABELS>;
};
