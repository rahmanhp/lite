import type { FieldInputProps, FieldSize } from "../input-utils";

export const LABELS = { copy: "Copy", copied: "Copied", show: "Show", hide: "Hide" };

export type CopyFieldProps = FieldInputProps & {
  /** The text to copy, such as a link or an API key. */
  value: string;
  size?: FieldSize;
  /** Hides the text behind dots, with a button to show it. Copy still copies the real text. */
  secret?: boolean;
  onCopied?: () => void;
  labels?: Partial<typeof LABELS>;
};
