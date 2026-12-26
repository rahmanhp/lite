import { DeviceMobileStrokeIcon, MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-react-native";
import { useColorScheme } from "react-native";
import { Enter } from "@/lib/enter";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

export type ThemeChoice = "light" | "dark" | "system";
const LABELS = { theme: "Theme", light: "Light", dark: "Dark", system: "System", toLight: "Switch to light", toDark: "Switch to dark" };
const ICONS = { light: SunStrokeIcon, dark: MoonStrokeIcon, system: DeviceMobileStrokeIcon };

export type ThemeToggleProps = {
  value: ThemeChoice;
  onValueChange: (theme: ThemeChoice) => void;
  /** One button that switches between Light and Dark, or three choices next to each other. */
  variant?: "button" | "segmented";
  /** In the segmented one: the names next to the icons. */
  showLabels?: boolean;
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
};

/** Switches between Light and Dark. The segmented one also has System, which follows the device. Give the value to `theme` of LiteProvider. */
export function ThemeToggle({ value, onValueChange, variant = "button", showLabels = false, size = "md", labels }: ThemeToggleProps) {
  const l = { ...LABELS, ...labels };
  const system = useColorScheme();
  if (variant === "segmented") {
    return (
      <ToggleGroup size={size === "lg" ? "md" : size} aria-label={l.theme} value={value} onValueChange={(next) => next && onValueChange(next as ThemeChoice)}>
        {(["light", "dark", "system"] as const).map((theme) => (
          <ToggleGroupItem key={theme} value={theme} aria-label={l[theme]}>
            <Icon as={ICONS[theme]} size={18} color={theme === value ? "fg" : "fgMuted"} />
            {showLabels && l[theme]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    );
  }
  const dark = value === "dark" || (value === "system" && system === "dark");
  return (
    <IconButton size={size} aria-label={dark ? l.toLight : l.toDark} onPress={() => onValueChange(dark ? "light" : "dark")}>
      <Enter key={dark ? "dark" : "light"} pop>
        <Icon as={dark ? MoonStrokeIcon : SunStrokeIcon} size={size === "lg" ? 24 : 20} />
      </Enter>
    </IconButton>
  );
}
