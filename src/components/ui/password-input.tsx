"use client";

import { CheckStrokeIcon, CircleStrokeIcon, EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { fieldAction, fieldBox, fieldSizes, fieldText, useControlled, type FieldInputProps, type FieldSize } from "./input-utils";

const LABELS = {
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

const TONES = ["bg-danger-solid", "bg-warning", "bg-primary", "bg-success"];

/** A password field with a button to show the text, a Caps Lock note, and rules with a strength bar when you set them. */
export function PasswordInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  size = "md",
  rules,
  labels,
  className,
  autoComplete = rules ? "new-password" : "current-password",
  onKeyUp,
  onBlur,
  "aria-describedby": describedBy,
  ...props
}: PasswordInputProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const met = (rules ?? []).map((rule) => new RegExp(rule.pattern, "u").test(value));
  const count = met.filter(Boolean).length;
  // 0 to 4 bars: none while empty, all of them only when every rule is met.
  const bars = value === "" || !rules ? 0 : Math.max(1, Math.floor((count / rules.length) * 4));

  return (
    <div data-slot="password-input" className={cn("flex w-full flex-col gap-2", className)}>
      <div className={cn(fieldBox, fieldSizes[size])}>
        <input
          type={shown ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => setValue(event.target.value)}
          onKeyUp={(event) => {
            onKeyUp?.(event);
            setCaps(event.getModifierState?.("CapsLock") ?? false);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setCaps(false);
          }}
          aria-describedby={[describedBy, rules && `${id}-rules`].filter(Boolean).join(" ") || undefined}
          className={cn(fieldText, "pl-3")}
          {...props}
        />
        <button
          type="button"
          aria-label={shown ? l.hide : l.show}
          disabled={props.disabled}
          onClick={() => setShown(!shown)}
          className={cn(fieldAction, "mx-1.5")}
        >
          {shown ? <EyeSlashStrokeIcon aria-hidden="true" /> : <EyeStrokeIcon aria-hidden="true" />}
        </button>
      </div>
      <p role="status" className="text-caption text-warning empty:hidden">
        {caps ? l.capsLock : ""}
      </p>
      {rules && (
        <>
          <div className="flex items-center gap-3">
            <div
              role="meter"
              aria-label={l.strength}
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={bars}
              aria-valuetext={bars ? l.levels[bars - 1] : undefined}
              className="flex flex-1 gap-1"
            >
              {[1, 2, 3, 4].map((bar) => (
                <span key={bar} className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className={cn(
                      "block h-full origin-left rounded-full transition duration-(--duration-slower)",
                      bar <= bars ? "scale-x-100" : "scale-x-0",
                      TONES[Math.max(bars, 1) - 1],
                    )}
                  />
                </span>
              ))}
            </div>
            {bars > 0 && (
              <span aria-hidden="true" className="text-caption text-fg-muted">
                {l.levels[bars - 1]}
              </span>
            )}
          </div>
          <ul id={`${id}-rules`} role="list" className="flex flex-col gap-1">
            {rules.map((rule, i) => (
              <li
                key={rule.label}
                className={cn("flex items-center gap-1.5 text-caption transition-colors", met[i] ? "text-fg" : "text-fg-muted")}
              >
                {met[i] ? (
                  <CheckStrokeIcon aria-hidden="true" className="size-3.5 shrink-0 animate-spring-in text-success" />
                ) : (
                  <CircleStrokeIcon aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                {rule.label}
                <span className="sr-only">, {met[i] ? l.met : l.notMet}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
