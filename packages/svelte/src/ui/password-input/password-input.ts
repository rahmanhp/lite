import type { FieldInputProps, FieldSize } from "../input-utils";

export const LABELS = {
  show: "Show password",
  hide: "Hide password",
  capsLock: "Caps Lock is on",
  strength: "Password strength",
  levels: ["Too weak", "Weak", "Good", "Strong"],
  met: "Met",
  notMet: "Not met",
};

export type PasswordRule = {
  label: string;
  /** A regular expression the password has to match, such as `"[0-9]"` or `".{8,}"`. */
  pattern: string;
};

export type PasswordInputProps = FieldInputProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: FieldSize;
  /** For a new password: what it needs, as a list that ticks off while people type, with a strength bar. */
  rules?: PasswordRule[];
  labels?: Partial<typeof LABELS>;
};

export const TONES = ["bg-danger-solid", "bg-warning", "bg-primary", "bg-success"];
