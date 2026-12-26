/** Example content: replace it with your own. */
export const content = {
  title: "Appearance",
  lead: "How the app looks on this device.",
  theme: "Theme",
  themes: { system: "System", light: "Light", dark: "Dark" },
  size: "Text size",
  sizes: { small: "Small", default: "Default", large: "Large" },
  density: "Compact lists",
  densityText: "Fit more rows on the screen.",
  preview: "Preview",
  rows: [
    { title: "Website redesign", text: "Due 12 January" },
    { title: "Mobile app", text: "Due 3 February" },
  ],
} as const;

export const SIZE = { small: "text-caption", default: "text-small", large: "text-body" } as const;

export type Size = keyof typeof SIZE;
