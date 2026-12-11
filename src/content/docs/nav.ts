/**
 * The docs tree, in the order of the Figma Application page. `label` is the sidebar text, `title` the page's H1 (falls
 * back to `label`) and `description` its lead and meta description. `ready: true` marks a page whose MDX file exists
 * in this folder (`<section>/<slug>.mdx`); only ready pages are linked, so the site never links to a missing page.
 */
export type DocPage = {
  slug: string;
  label: string;
  title?: string;
  description?: string;
  ready?: boolean;
  /** A Badge above the H1, such as "Coming soon" for a page about something not released yet. */
  badge?: string;
  /** The page's frame in the Lite Figma file (node id, e.g. "32:781"), for "Open in Figma". */
  figma?: string;
  /** Child pages (for example Components / Web / Button), shown as a nested group in the sidebar. */
  pages?: DocPage[];
};

export type DocSection = { slug: string; label: string; pages: DocPage[] };

export const DOCS: DocSection[] = [
  {
    slug: "get-started",
    label: "Get Started",
    pages: [
      {
        slug: "overview",
        figma: "28:2",
        label: "Overview",
        title: "Get started with Lite",
        description:
          "Lite is a free, open design system: tokens, accessible React components, ready-made blocks, web tools and Figma kits that match the code one to one.",
        ready: true,
      },
      {
        slug: "whats-new",
        figma: "31:8",
        label: "What's new",
        description: "Releases, new kits and updates to Lite, newest first.",
        ready: true,
      },
      {
        slug: "design",
        figma: "28:732",
        label: "Design",
        title: "Design with Lite",
        description:
          "Start from a Lite kit in Figma. Variables, text styles and components are ready, and they share names with the code.",
        ready: true,
      },
      {
        slug: "develop",
        figma: "31:747",
        label: "Develop",
        title: "Develop with Lite",
        description: "Add Lite to a React project. Tokens come as CSS variables, and components are yours to copy and change.",
        badge: "Coming soon",
        ready: true,
      },
    ],
  },
  {
    slug: "language",
    label: "Language",
    pages: [
      {
        slug: "principles",
        figma: "32:2",
        label: "Principles",
        title: "Design principles",
        description: "Four ideas guide every token, component and page in Lite. Use them to make calls the docs do not cover.",
        ready: true,
      },
      {
        slug: "personality",
        figma: "32:781",
        label: "Personality",
        description: "Lite is calm, helpful and honest. It feels like a good tool: quiet until you need it, then clear about what it does.",
        ready: true,
      },
      {
        slug: "visual-style",
        figma: "33:8",
        label: "Visual style",
        description: "Neutral surfaces, one blue accent, Manrope type and soft corners. A small palette of choices that stays consistent across every screen.",
        ready: true,
      },
      {
        slug: "brand-assets",
        figma: "33:759",
        label: "Brand assets",
        description: "The Lite logo, name and colors. Use them to point to Lite, not to make your product look like part of it.",
        ready: true,
      },
    ],
  },
  {
    slug: "practices",
    label: "Practices",
    pages: [
      { slug: "accessibility", label: "Accessibility" },
      { slug: "writing", label: "Writing" },
      { slug: "handoff", label: "Handoff" },
      { slug: "patterns", label: "Patterns" },
      { slug: "design-tokens", label: "Design tokens" },
    ],
  },
  {
    slug: "foundations",
    label: "Foundations",
    pages: [
      { slug: "overview", label: "Overview" },
      { slug: "color", label: "Color" },
      { slug: "typography", label: "Typography" },
      { slug: "layout", label: "Layout" },
      { slug: "shapes", label: "Shapes" },
      { slug: "elevation", label: "Elevation" },
      { slug: "materials", label: "Materials" },
      { slug: "motion", label: "Motion" },
      { slug: "iconography", label: "Iconography" },
    ],
  },
  {
    slug: "components",
    label: "Components",
    pages: [
      { slug: "overview", label: "Overview" },
      { slug: "web", label: "Web" },
      { slug: "ios", label: "iOS and iPadOS" },
      { slug: "macos", label: "macOS" },
      { slug: "android", label: "Android" },
      { slug: "windows", label: "Windows" },
    ],
  },
  {
    slug: "blocks",
    label: "Blocks",
    pages: [
      { slug: "overview", label: "Overview" },
      { slug: "authentication", label: "Authentication" },
      { slug: "onboarding", label: "Onboarding" },
      { slug: "dashboard", label: "Dashboard" },
      { slug: "data-and-settings", label: "Data & settings" },
      { slug: "marketing", label: "Marketing" },
      { slug: "app-patterns", label: "App patterns" },
    ],
  },
  {
    slug: "tools",
    label: "Tools",
    pages: [
      { slug: "overview", label: "Overview" },
      { slug: "palette-generator", label: "Palette generator" },
      { slug: "contrast-checker", label: "Contrast checker" },
      { slug: "type-scale", label: "Type scale" },
      { slug: "token-converter", label: "Token converter" },
      { slug: "theme-editor", label: "Theme editor" },
    ],
  },
  {
    slug: "resources",
    label: "Resources",
    pages: [
      { slug: "figma-kits", label: "Figma kits" },
      { slug: "figma-plugins", label: "Figma plugins" },
      { slug: "lite-icons", label: "Lite Icons" },
      { slug: "lite-logos", label: "Lite Logos" },
      { slug: "changelog", label: "Changelog" },
      { slug: "license", label: "License" },
      { slug: "terms", label: "Terms of use" },
      { slug: "privacy", label: "Privacy & cookies" },
    ],
  },
];
