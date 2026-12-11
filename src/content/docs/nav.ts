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
        label: "Overview",
        title: "Get started with Lite",
        description:
          "Lite is a free, open design system: tokens, accessible React components, ready-made blocks, web tools and Figma kits that match the code one to one.",
        ready: true,
      },
      { slug: "whats-new", label: "What's new" },
      { slug: "design", label: "Design" },
      { slug: "develop", label: "Develop" },
    ],
  },
  {
    slug: "language",
    label: "Language",
    pages: [
      { slug: "principles", label: "Principles" },
      { slug: "personality", label: "Personality" },
      { slug: "visual-style", label: "Visual style" },
      { slug: "brand-assets", label: "Brand assets" },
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
