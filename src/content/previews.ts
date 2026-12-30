/**
 * Copy of the live previews at the top of the component and block pages (`PreviewFrame`): the devices of each platform,
 * and what each part of a preview is. `match` is the CSS selector that finds the part in the preview.
 */
import type { PlatformId } from "@/lib/platforms";

export type PreviewPart = {
  match: string;
  name: string;
  text: string;
  /** The component that a part of a block is. */
  page?: string;
};

export type PreviewDevice = {
  id: string;
  label: string;
  icon: "desktop" | "laptop" | "tablet" | "phone" | "window";
  /** How wide the content is in px. Without it the content fills the preview. */
  width?: number;
};

const PHONES_AND_TABLETS: PreviewDevice[] = [
  { id: "phone-portrait", label: "Phone Portrait", icon: "phone", width: 375 },
  { id: "phone-landscape", label: "Phone Landscape", icon: "phone", width: 640 },
  { id: "tablet-portrait", label: "Tablet Portrait", icon: "tablet", width: 560 },
  { id: "tablet-landscape", label: "Tablet Landscape", icon: "tablet", width: 680 },
];

export const DEVICES: Record<PlatformId, PreviewDevice[]> = {
  web: [
    { id: "desktop", label: "Desktop", icon: "desktop" },
    { id: "laptop", label: "Laptop", icon: "laptop", width: 640 },
    { id: "tablet", label: "Tablet", icon: "tablet", width: 544 },
    { id: "mobile", label: "Mobile", icon: "phone", width: 375 },
  ],
  ios: PHONES_AND_TABLETS.map((device) => ({ ...device, label: device.label.replace("Phone", "iPhone").replace("Tablet", "iPad") })),
  macos: [
    { id: "wide", label: "Wide window", icon: "desktop", width: 640 },
    { id: "small", label: "Small window", icon: "window", width: 400 },
  ],
  android: PHONES_AND_TABLETS,
  windows: [
    { id: "desktop", label: "Desktop", icon: "desktop", width: 680 },
    { id: "laptop", label: "Laptop", icon: "laptop", width: 600 },
    { id: "tablet", label: "Tablet", icon: "tablet", width: 480 },
  ],
  "react-native": PHONES_AND_TABLETS,
};

const part = (id: string, name: string, text: string): PreviewPart => ({ match: `[data-part="${id}"]`, name, text });

const WEB_BUTTONS = [
  part("primary", "Primary", "The main action. Use one per view."),
  part("secondary", "Secondary", "Other actions next to the primary one."),
  part("ghost", "Ghost", "Low-priority actions, toolbars and dense areas."),
  part("danger", "Danger", "Deletes something or can't be undone."),
];

/** The Button page: a form people know that uses every variant. */
export const buttonPreview = {
  hint: "Hover a button to see its variant and when to use it.",
  /** Under a preview of a platform that does not run in a browser. */
  picture: {
    ios: "This is a picture of how it looks, not a running app. Colors, sizes and text match the Swift package.",
    macos: "This is a picture of how it looks, not a running app. Colors, sizes and text match the Swift package.",
    android: "This is a picture of how it looks, not a running app. Colors, sizes and text match the Gradle package.",
    windows: "This is a picture of how it looks, not a running app. Colors, sizes and text match the NuGet package.",
    "react-native": "This is a picture of how it looks, not a running app. Colors, sizes and text match the React Native package.",
  },
  label: (platform: string) => `A profile form with every button variant, on ${platform}`,
  parts: {
    web: WEB_BUTTONS,
    "react-native": WEB_BUTTONS,
    ios: [
      part("filled", "Filled", "The main action. Use one per screen."),
      part("tinted", "Tinted", "Secondary actions next to a filled one."),
      part("bordered", "Bordered", "Neutral actions, such as Cancel."),
      part("plain", "Plain", "Low-priority actions and actions in lists."),
      part("destructive", "Destructive", "Deletes something or can't be undone."),
    ],
    macos: [
      part("default", "Default", "The main action. Return runs it."),
      part("bordered", "Bordered", "Other actions in a window or dialog."),
      part("borderless", "Borderless", "Actions inside toolbars and lists."),
      part("destructive", "Destructive", "Deletes something or can't be undone."),
    ],
    android: [
      part("filled", "Filled", "The main action. Use one per screen."),
      part("tonal", "Tonal", "Secondary actions that still need weight."),
      part("outlined", "Outlined", "Medium-emphasis actions."),
      part("text", "Text", "Low-emphasis actions, such as in dialogs."),
      part("destructive", "Destructive", "Any variant with destructive on: it deletes something."),
    ],
    windows: [
      part("accent", "Accent", "The main action. Use one per view."),
      part("standard", "Standard", "Other actions."),
      part("subtle", "Subtle", "Low-emphasis actions in toolbars and lists."),
    ],
  } satisfies Record<PlatformId, PreviewPart[]>,
  form: {
    title: "Edit profile",
    lead: "Your team sees your name and photo.",
    initials: "MA",
    photo: "Change photo",
    name: ["Name", "Maya Adams"],
    email: ["Email", "maya@example.com"],
    cancel: "Cancel",
    save: "Save changes",
    share: "Share profile",
    remove: "Delete account",
    removeText: "This removes your data for good.",
  },
} as const;

/** Parts of a block that say more than what the component is. The others come from its code. `page` is the component's name. */
export const blockParts: Record<string, PreviewPart[]> = {
  "sign-in": [
    { match: '[data-slot="button"][type="submit"]', name: "Button", text: "Primary and full width. The one main action.", page: "button" },
    { match: '[data-slot="button"]', name: "Button", text: "Secondary, for the other way to sign in.", page: "button" },
    { match: '[data-slot="input"]', name: "Input", text: "Saved emails and passwords can fill it in.", page: "input" },
    { match: '[data-slot="checkbox"]', name: "Checkbox", text: "On by default, so people stay signed in.", page: "checkbox" },
    { match: '[data-slot="label"]', name: "Label", text: "Always visible, above or next to its control.", page: "label" },
    { match: '[data-slot="link"]', name: "Link", text: "Goes to another page, so it is not a button.", page: "link" },
    { match: '[data-slot="separator-label"]', name: "Separator", text: "Sets the two ways to sign in apart.", page: "separator" },
    { match: '[data-slot="card"]', name: "Card", text: "Holds the form and sets its width.", page: "card" },
  ],
};

/** Under the preview of the other components. */
export const partHint = "Hover a part to see what it is and what it does.";

const picture = (kit: string) => ({
  same: `This is a picture, not a running app. The ${kit} draws it with native code, so small details can differ.`,
  drawn: `This is a simple drawing, not a running app. The ${kit} has the real control.`,
});
const PICTURES = { web: picture("package"), ios: picture("Swift package"), macos: picture("Swift package"), android: picture("Gradle package"), windows: picture("NuGet package"), "react-native": picture("React Native package") };
/** Under a picture: `same` shows the component of the web, `drawn` the drawing of the tile. */
export const pictureNote = {
  same: Object.fromEntries(Object.entries(PICTURES).map(([id, { same }]) => [id, same])) as Record<PlatformId, string>,
  drawn: Object.fromEntries(Object.entries(PICTURES).map(([id, { drawn }]) => [id, drawn])) as Record<PlatformId, string>,
};

export const blockHint = {
  web: "Hover a part to see which component it is. The block works: try it.",
  picture: "Hover a part to see which component it is. Click it to open its page.",
};

/** The rules at the end of the prompt of a component page, by component and platform. The others are the "Do and don't" of the page. */
export const promptRules: Record<string, Record<PlatformId, string>> = {
  button: {
    web: "Variants: primary, secondary, ghost, danger. Sizes: sm, md, lg.\nUse one primary button per view.",
    "react-native": "Variants: primary, secondary, ghost, danger. Sizes: sm, md, lg.\nUse one primary button per screen.",
    ios: "Styles: filled, tinted, bordered, plain. Set role: .destructive when it deletes something.\nUse one filled button per screen.",
    macos: "Styles: default, bordered, plain. Set role: .destructive when it deletes something.\nUse one default button per window or dialog.",
    android: "Variants: Filled, Tonal, Outlined, Text. Set destructive = true when it deletes something.\nUse one filled button per screen.",
    windows: "Styles: AccentButtonStyle, the standard style, SubtleButtonStyle.\nUse one accent button per view.",
  },
};

const PLACE = "Put it where I describe next and connect it to real logic.";

/**
 * What someone pastes into an AI agent to add a component or a block. `{framework}` becomes the picked framework.
 * `code` is an example, for the platforms that take Lite as a package.
 */
export function promptFor({ name, slug, platform, block, rules, setup, docs, code }: { name: string; slug: string; platform: PlatformId; block?: string; rules?: string; setup: string; docs: string; code: string }) {
  const cli = platform === "web" || platform === "react-native";
  const project = { web: "{framework} project", "react-native": "React Native app", ios: "iOS app (SwiftUI)", macos: "macOS app (SwiftUI)", android: "Android app (Jetpack Compose)", windows: "Windows app (WinUI 3)" }[platform];
  const pack = {
    ios: "the Swift package https://github.com/rahmanhp/lite with its product LiteDSComponents",
    macos: "the Swift package https://github.com/rahmanhp/lite with its product LiteDSComponents",
    android: "the Gradle dependency io.github.rahmanhp:liteds-components",
    windows: "the NuGet package LiteDS.Components",
  };
  const blockPack = {
    ios: "the Swift package https://github.com/rahmanhp/lite with its product LiteDSBlocks",
    macos: "the Swift package https://github.com/rahmanhp/lite with its product LiteDSBlocks",
    android: "the Gradle dependency io.github.rahmanhp:liteds-blocks",
    windows: "the NuGet package LiteDS.Blocks",
  };
  const place = block ? "Put it on the page I name next." : PLACE;
  const steps = cli
    ? [
        `From the project root, run: npx @liteds/cli add ${block ? "block-" : ""}${slug}\n   If Lite is not set up yet, run npx @liteds/cli init first.`,
        `Import it from @/components/${block ? "blocks" : "ui"}/${slug}.`,
        place,
      ]
    : [`Add ${(block ? blockPack : pack)[platform as keyof typeof pack]}, if it is not there yet.\n   How to set it up: ${setup}`, block ? `Use its ${block}. The docs below show its code.` : "Write it as in the example below.", place];
  return [
    `Add the Lite ${name}${block ? " block" : ""} to my ${project}.`,
    steps.map((step, i) => `${i + 1}. ${step}`).join("\n"),
    ...(rules ? [rules] : []),
    ...(cli || block ? [] : [`Example:\n${code}`]),
    `Docs: ${docs}`,
  ].join("\n\n");
}
