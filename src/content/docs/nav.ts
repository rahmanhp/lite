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
  /** Badges above the H1, such as "4 blocks", or a kit's count and the patterns it follows. */
  badge?: string | readonly string[];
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
      {
        slug: "accessibility",
        figma: "34:2",
        label: "Accessibility",
        description: "Lite targets WCAG 2.1 AA. Components handle the hard parts; these practices keep your screens accessible too.",
        ready: true,
      },
      {
        slug: "writing",
        figma: "34:826",
        label: "Writing",
        description: "Short, plain and specific. Good copy tells people what happens and what to do next.",
        ready: true,
      },
      {
        slug: "handoff",
        figma: "34:1605",
        label: "Handoff",
        description: "When design and code share tokens and components, handoff is a conversation, not a translation.",
        ready: true,
      },
      {
        slug: "patterns",
        figma: "35:11",
        label: "Patterns",
        description: "Common problems, solved the same way everywhere. Patterns combine components into flows people already understand.",
        ready: true,
      },
      {
        slug: "design-tokens",
        figma: "35:766",
        label: "Design tokens",
        description: "Tokens are the names behind every value. They connect the Figma variables to the CSS your product ships.",
        ready: true,
      },
    ],
  },
  {
    slug: "foundations",
    label: "Foundations",
    pages: [
      {
        slug: "overview",
        label: "Overview",
        title: "Foundations",
        description: "The building blocks behind every component: color, type, layout, shape, elevation, materials, motion and icons. Each one is a set of tokens in Figma and in code.",
        ready: true,
      },
      {
        slug: "color",
        figma: "16:2",
        label: "Color",
        description: "Color in Lite is a set of roles. Use the role that describes the job, and the right value follows in Light and Dark.",
        ready: true,
      },
      {
        slug: "typography",
        figma: "17:5",
        label: "Typography",
        description: "Lite uses Manrope, a modern grotesque with open shapes that stays readable from small captions to large headings.",
        ready: true,
      },
      {
        slug: "layout",
        figma: "18:8",
        label: "Layout",
        description: "Everything sits on a 4px grid. Spacing tokens, breakpoints and containers keep pages calm on every screen size.",
        ready: true,
      },
      {
        slug: "shapes",
        figma: "36:11",
        label: "Shapes",
        description: "Soft, consistent corners make Lite feel friendly without looking playful. Bigger surfaces get bigger radius.",
        ready: true,
      },
      {
        slug: "elevation",
        figma: "36:691",
        label: "Elevation",
        description: "Lite separates layers with lines first and shadows second. Shadows mean something floats above the page.",
        ready: true,
      },
      {
        slug: "materials",
        figma: "273:6605",
        label: "Materials",
        description: "A material is a translucent surface that softly blurs what scrolls behind it. Lite uses it only for bars that stay put while content scrolls: the header and the sidebar. Menus, popovers and dialogs stay solid.",
        ready: true,
      },
      {
        slug: "motion",
        figma: "37:17",
        label: "Motion",
        description: "Motion in Lite is short and calm. It explains what changed and where things went, then gets out of the way.",
        ready: true,
      },
      {
        slug: "iconography",
        figma: "37:769",
        label: "Iconography",
        description: "Lite uses Lite Icons: 1,253 icons drawn on a 24px grid with a 1.5px stroke, in Stroke, Solid and Twotone styles.",
        ready: true,
      },
    ],
  },
  {
    slug: "components",
    label: "Components",
    pages: [
      {
        slug: "overview",
        figma: "236:5620",
        label: "Overview",
        title: "Components",
        description:
          "Accessible components for the web, plus native kits for iOS and iPadOS, macOS, Android and Windows. One set of tokens styles them all.",
        ready: true,
      },
      {
        slug: "web",
        figma: "236:5883",
        label: "Web",
        title: "Lite Web UI Kit",
        description: "54 components for websites, web apps and dashboards, in React and Figma.",
        badge: ["54 components", "React"],
        ready: true,
        pages: [
          {
            slug: "button",
            figma: "236:21290",
            label: "Button",
            description: "Buttons start an action: save, send, open or delete. Use one primary button per view and keep the rest quieter.",
            ready: true,
          },
        ],
      },
      {
        slug: "ios",
        figma: "236:19191",
        label: "iOS and iPadOS",
        title: "Lite iOS and iPadOS UI Kit",
        description: "Components that follow Apple’s iOS and iPadOS patterns, styled with Lite tokens.",
        badge: ["22 components", "SwiftUI patterns"],
        ready: true,
      },
      {
        slug: "macos",
        figma: "236:19700",
        label: "macOS",
        title: "Lite macOS UI Kit",
        description: "Desktop components for Mac apps, with Lite tokens and macOS behavior.",
        badge: ["24 components", "AppKit patterns"],
        ready: true,
      },
      {
        slug: "android",
        figma: "236:20266",
        label: "Android",
        title: "Lite Android UI Kit",
        description: "Components that follow Material patterns on Android, styled with Lite tokens.",
        badge: ["23 components", "Compose patterns"],
        ready: true,
      },
      {
        slug: "windows",
        figma: "236:20770",
        label: "Windows",
        title: "Lite Windows UI Kit",
        description: "Components that follow Fluent patterns on Windows, styled with Lite tokens.",
        badge: ["24 components", "WinUI patterns"],
        ready: true,
      },
    ],
  },
  {
    slug: "blocks",
    label: "Blocks",
    pages: [
      {
        slug: "overview",
        figma: "236:21740",
        label: "Overview",
        title: "Blocks",
        description: "Ready-made screens built from Lite components. Copy a block, change the content and ship it.",
        ready: true,
      },
      {
        slug: "authentication",
        figma: "236:22039",
        label: "Authentication",
        description: "Sign-in and account screens with clear labels, helpful errors and room for single sign-on.",
        badge: "4 blocks",
        ready: true,
      },
      {
        slug: "onboarding",
        figma: "236:22413",
        label: "Onboarding",
        description: "Help people reach their first success fast: a warm welcome, a few steps and a clear checklist.",
        badge: "3 blocks",
        ready: true,
      },
      {
        slug: "dashboard",
        figma: "236:22721",
        label: "Dashboard",
        description: "Show what changed and what needs attention. Numbers first, details one click away.",
        badge: "3 blocks",
        ready: true,
      },
      {
        slug: "data-and-settings",
        figma: "238:4713",
        label: "Data & settings",
        title: "Data and settings",
        description: "Forms and tables that stay readable as they grow: grouped settings, clear switches and a sticky save bar.",
        badge: "2 blocks",
        ready: true,
      },
      {
        slug: "marketing",
        figma: "238:5047",
        label: "Marketing",
        description: "Sections for product sites: a strong hero, features that explain, honest pricing and a closing call to action.",
        badge: "3 blocks",
        ready: true,
      },
      {
        slug: "app-patterns",
        figma: "238:5374",
        label: "App patterns",
        description: "Small pieces every app needs: empty states, confirm dialogs and a command palette.",
        badge: "4 blocks",
        ready: true,
      },
      {
        slug: "adaptive",
        figma: "420:25732",
        label: "Adaptive",
        description: "Blocks that follow the space they get: compact on phones, medium on tablets and expanded on large screens.",
        badge: "1 block",
        ready: true,
      },
    ],
  },
  {
    slug: "tools",
    label: "Tools",
    pages: [
      {
        slug: "overview",
        figma: "239:5082",
        label: "Overview",
        title: "Tools",
        description: "Free web tools for the everyday work of a design system. They run in your browser and use Lite tokens.",
        ready: true,
      },
      {
        slug: "palette-generator",
        figma: "239:5399",
        label: "Palette generator",
        description: "Start from one color and get an 11-step scale with even lightness and contrast checks built in.",
        ready: true,
      },
      {
        slug: "contrast-checker",
        figma: "239:5662",
        label: "Contrast checker",
        description: "Check any pair of colors against WCAG 2.1 and get a passing alternative in one click.",
        ready: true,
      },
      {
        slug: "type-scale",
        figma: "240:5382",
        label: "Type scale",
        description: "Pick a base size and a ratio, preview real text, and export the scale as tokens.",
        ready: true,
      },
      {
        slug: "token-converter",
        figma: "240:5617",
        label: "Token converter",
        description: "Paste W3C design tokens and get CSS variables, a Tailwind theme or flat JSON.",
        ready: true,
      },
      {
        slug: "theme-editor",
        figma: "240:5822",
        label: "Theme editor",
        description: "Change Lite roles, see every component update live, and export your theme for Figma and code.",
        ready: true,
      },
    ],
  },
  {
    slug: "resources",
    label: "Resources",
    pages: [
      {
        slug: "figma-kits",
        figma: "241:5647",
        label: "Figma kits",
        description: "Five free kits on Figma Community, one per platform. Each uses Lite variables, text styles and icons.",
        badge: "Free",
        ready: true,
      },
      {
        slug: "figma-plugins",
        figma: "254:6504",
        label: "Figma plugins",
        description: "Eleven free plugins bring Lite into Figma: two for the Lite ecosystem, and nine that build themes and keep your files in line with Lite.",
        badge: "Free",
        ready: true,
      },
      {
        slug: "lite-icons",
        figma: "241:6146",
        label: "Lite Icons",
        description: "The icon set behind Lite: 1,253 icons on a 24px grid, in Stroke, Solid and Twotone, for Figma, React and SVG.",
        badge: "Lite ecosystem",
        ready: true,
      },
      {
        slug: "lite-logos",
        figma: "241:6433",
        label: "Lite Logos",
        description: "2,516 brand logos as icons and wordmarks, in each brand’s own colors, ready for Figma and the web.",
        badge: "Lite ecosystem",
        ready: true,
      },
      {
        slug: "changelog",
        figma: "252:6261",
        label: "Changelog",
        description: "Every Lite release, written for designers and developers. The site and the @liteds packages share one version number.",
        ready: true,
      },
      {
        slug: "license",
        figma: "252:6521",
        label: "License",
        title: "Lite License",
        description: "Lite is free for personal and commercial work. Use the tokens, components, blocks and Figma kits in your own products, and change the code you copy as much as you like.",
        ready: true,
      },
      {
        slug: "terms",
        figma: "252:6764",
        label: "Terms of use",
        description: "These terms cover the Lite site, its tools and the Figma files. Using any of them means you agree to these terms.",
        ready: true,
      },
      {
        slug: "privacy",
        figma: "252:6952",
        label: "Privacy & cookies",
        title: "Privacy and cookies",
        description: "Lite doesn’t track you. There are no accounts, no ads and no tracking cookies. This page lists the little that is counted and where your settings are kept.",
        ready: true,
      },
    ],
  },
];
