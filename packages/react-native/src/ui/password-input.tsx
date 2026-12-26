import { CheckStrokeIcon, CircleStrokeIcon, EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { useControlled } from "@/lib/controlled";
import { Box } from "./box";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Input, type InputProps } from "./input";
import { Text } from "./text";

const LABELS = {
  show: "Show password",
  hide: "Hide password",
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
export type PasswordInputProps = Omit<InputProps, "secureTextEntry" | "trailing"> & {
  value?: string;
  defaultValue?: string;
  /** For a new password: what it needs, as a list that ticks off while people type, with a strength bar. */
  rules?: PasswordRule[];
  labels?: Partial<typeof LABELS>;
};
const TONES = ["dangerSolid", "warning", "primary", "success"] as const;

/** A password people can show, with its rules when they choose a new one. */
export function PasswordInput({ value: valueProp, defaultValue = "", onValueChange, rules, labels, ...props }: PasswordInputProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [shown, setShown] = useState(false);
  const met = (rules ?? []).map((rule) => new RegExp(rule.pattern, "u").test(value));
  const count = met.filter(Boolean).length;
  // 0 to 4 bars: none while empty, all of them only when every rule is met.
  const bars = value === "" || !rules ? 0 : Math.max(1, Math.floor((count / rules.length) * 4));
  return (
    <Box gap={2}>
      <Input
        autoComplete={rules ? "new-password" : "current-password"}
        textContentType={rules ? "newPassword" : "password"}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        {...props}
        value={value}
        onValueChange={setValue}
        secureTextEntry={!shown}
        trailing={
          <IconButton size="sm" color="fgMuted" aria-label={shown ? l.hide : l.show} disabled={props.disabled} onPress={() => setShown(!shown)} mr={-2}>
            {shown ? <EyeSlashStrokeIcon /> : <EyeStrokeIcon />}
          </IconButton>
        }
      />
      {rules && (
        <>
          <Box row align="center" gap={3} accessible role="meter" aria-label={l.strength} aria-valuemin={0} aria-valuemax={4} aria-valuenow={bars} aria-valuetext={bars ? l.levels[bars - 1] : undefined}>
            <Box row flex gap={1}>
              {[1, 2, 3, 4].map((bar) => (
                <Box key={bar} flex h={4} radius="full" bg={bar <= bars ? TONES[bars - 1] : "muted"} />
              ))}
            </Box>
            {bars > 0 && (
              <Text variant="caption" color="fgMuted">
                {l.levels[bars - 1]}
              </Text>
            )}
          </Box>
          <Box gap={1}>
            {rules.map((rule, i) => (
              <Box key={rule.label} row align="center" gap={1.5} accessible aria-label={`${rule.label}, ${met[i] ? l.met : l.notMet}`}>
                <Icon as={met[i] ? CheckStrokeIcon : CircleStrokeIcon} size={14} color={met[i] ? "success" : "fgMuted"} />
                <Text variant="caption" color={met[i] ? "fg" : "fgMuted"}>
                  {rule.label}
                </Text>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
