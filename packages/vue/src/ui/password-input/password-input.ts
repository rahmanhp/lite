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

export const TONES = ["bg-danger-solid", "bg-warning", "bg-primary", "bg-success"];
