/**
 * Every visible string of the site, in English (the site's only language for now). A later language gets a file
 * with the same shape (`Copy`) next to this one, so no string lives inside a component.
 */
export const en = {
  meta: {
    title: "Lite Design System — A free design system for every screen",
    description:
      "Lite Design System is a free design system: design tokens, accessible React components, ready-made blocks, tools for designers and Figma kits for Web, iOS and iPadOS, macOS, Android and Windows that match the code one to one. Coming soon.",
    ogTitle: "Lite Design System — coming soon",
    ogDescription: "Tokens, accessible components, blocks and tools that match one to one in Figma and in code.",
    keywords: [
      "design system",
      "free design system",
      "React components",
      "UI kit",
      "design tokens",
      "Tailwind CSS",
      "shadcn",
      "Figma library",
      "Figma UI kit",
      "Lite Design System",
    ],
  },
  logo: "Lite",
  hero: {
    badge: "Coming soon",
    title: "Design and build light, clear products for every screen.",
    lead:
      "Lite is a free design system: tokens, accessible components, blocks and tools that match one to one in Figma and in code, for Web, iOS and iPadOS, macOS, Android and Windows.",
  },
  footer: {
    ecosystem: "Lite ecosystem",
    soon: "coming soon",
    newTab: "(opens in a new tab)",
    credit: "Created by",
  },
  notFound: {
    eyebrow: "404",
    title: "This page could not be found",
    text: "Lite Design System is still being prepared. For now, everything is on the home page.",
    back: "Go to the home page",
  },
} as const;

export type Copy = typeof en;
