/**
 * The platforms of the Components and Blocks pages, in the order of the picker. `id` is in their URLs after the section
 * (`/components/android/actions/button`) and the folder of their MDX files; `short` is for a badge. Client components import this file, so keep
 * it small.
 */
export const PLATFORMS = [
  { id: "web", label: "Web", short: "Web" },
  { id: "ios", label: "iOS and iPadOS", short: "iOS" },
  { id: "macos", label: "macOS", short: "macOS" },
  { id: "android", label: "Android", short: "Android" },
  { id: "windows", label: "Windows", short: "Windows" },
  { id: "react-native", label: "React Native and Expo", short: "React Native" },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]["id"];
export const PLATFORM_IDS = PLATFORMS.map(({ id }) => id);

export const PLATFORM_LABELS = Object.fromEntries(PLATFORMS.map(({ id, label }) => [id, label])) as Record<PlatformId, string>;

export const isPlatform = (value: string | undefined): value is PlatformId => PLATFORM_IDS.includes(value as PlatformId);

/** The parts of the site that differ by platform. Alone, such as `/components`, they open the last platform someone looked at. */
export const PLATFORM_SECTIONS = ["setup", "components", "blocks"];

/** The platform of a URL, or null on a page that is the same for all of them. */
export function platformOf(pathname: string | null): PlatformId | null {
  const [, section, platform] = pathname?.split("/") ?? [];
  return PLATFORM_SECTIONS.includes(section) && isPlatform(platform) ? platform : null;
}

/** The last platform someone looked at, kept for a year. A cookie, because `vercel.json` reads it to open `/components`. */
export const PLATFORM_COOKIE = "liteds-platform";

/**
 * The same control under other names, for people who change the platform on its page. Without an entry here, a page leads
 * to the one with its own name, or to its category.
 */
export const SAME_CONTROL: Partial<Record<PlatformId, string>>[] = [
  { web: "switch", "react-native": "switch", ios: "toggle", macos: "switch", android: "switch", windows: "toggle-switch" },
  { web: "toggle", "react-native": "toggle", windows: "toggle-button" },
  { web: "toggle-group", "react-native": "toggle-group", ios: "segmented-control", macos: "segmented-control", android: "segmented-button", windows: "selector-bar" },
  { web: "input", "react-native": "input", ios: "text-field", macos: "text-field", android: "text-field", windows: "text-box" },
  { web: "search-input", "react-native": "search-input", ios: "search-field", macos: "search-field", android: "search-input" },
  { web: "number-input", "react-native": "number-input", windows: "number-box" },
  { web: "select", "react-native": "select", ios: "picker", macos: "pop-up-button", windows: "combo-box" },
  { web: "checkbox", "react-native": "checkbox", macos: "checkbox", android: "checkbox", windows: "check-box" },
  { web: "radio-group", "react-native": "radio-group", macos: "radio-button", android: "radio-button", windows: "radio-button" },
  { web: "alert", "react-native": "alert", windows: "info-bar" },
  { web: "toast", "react-native": "toast", android: "snackbar" },
  { web: "progress", "react-native": "progress", ios: "progress-view", macos: "progress-indicator", android: "progress-indicator", windows: "progress-bar" },
  { web: "spinner", "react-native": "spinner", ios: "activity-indicator", windows: "progress-ring" },
  { web: "dialog", "react-native": "dialog", android: "dialog", windows: "content-dialog" },
  { web: "alert-dialog", "react-native": "alert-dialog", ios: "alert", macos: "alert" },
  { web: "sheet", "react-native": "sheet", ios: "sheet", macos: "sheet", android: "bottom-sheet" },
  { web: "popover", "react-native": "popover", macos: "popover", windows: "flyout" },
  { web: "dropdown-menu", "react-native": "dropdown-menu", macos: "menu", android: "menu", windows: "menu-flyout" },
  { web: "tabs", "react-native": "tabs", ios: "tab-bar", macos: "tab-view", android: "tabs", windows: "selector-bar" },
  { web: "breadcrumb", windows: "breadcrumb-bar" },
  { web: "sidebar", macos: "sidebar", android: "navigation-drawer", windows: "navigation-view" },
  { web: "avatar", "react-native": "avatar", windows: "person-picture" },
  { web: "accordion", "react-native": "accordion", macos: "disclosure-group", windows: "expander" },
  { web: "separator", "react-native": "separator", android: "divider" },
  { web: "stepper", "react-native": "stepper" },
  { ios: "stepper", macos: "stepper", windows: "number-box" },
];

/** Whose drawings a platform uses: React Native looks like the web. */
export const drawingOf = (platform: PlatformId) => (platform === "react-native" ? "web" : platform);
