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
  /** Site chrome (header, drawer, search, theme, footer) of the full site. */
  site: {
    skip: "Skip to content",
    mainNav: "Main",
    docsNav: "Docs",
    search: {
      open: "Search the docs",
      placeholder: "Search the docs…",
      label: "Search pages",
      empty: "No pages found.",
      dialog: "Search",
    },
    findPage: { placeholder: "Find a page", label: "Find a page", empty: "No pages match." },
    theme: { toLight: "Switch to light theme", toDark: "Switch to dark theme", label: "Switch theme" },
    menu: { open: "Open menu", close: "Close menu" },
    figmaKit: "Figma kit",
    github: "GitHub",
    version: "Version",
    footer: {
      tagline: "A free design system for every screen: tokens, components, blocks and tools that match in Figma and in code.",
      columns: { docs: "Docs", resources: "Resources", ecosystem: "Lite ecosystem", legal: "Legal" },
      figmaCommunity: "Figma Community",
      license: "Free to use with credit",
    },
  },
  /** Docs page chrome. */
  docs: {
    home: "Home",
    breadcrumb: "Breadcrumb",
    onThisPage: "On this page",
    feedback: "Give feedback",
    pager: { label: "Pages", prev: "Previous", next: "Next" },
    do: "Do",
    dont: "Don't",
    code: {
      copy: "Copy code",
      copied: "Copied",
      /** Header of a fenced code block, by its language. */
      languages: { bash: "Terminal", tsx: "TSX", css: "CSS" },
    },
  },
  home: {
    meta: {
      title: "Lite Design System — A free design system for every screen",
      description:
        "A free design system: design tokens, accessible React components, ready-made blocks, tools for designers and Figma kits for Web, iOS and iPadOS, macOS, Android and Windows that match the code one to one.",
    },
    announcement: { badge: "New", text: "Five Lite kits are now on Figma Community" },
    /**
     * The hero line in parts, as the Figma lines break at 1440px: "Design ▢ and build light," / "▢ clear products for" /
     * "every ▢ screen." (▢ = an icon tile).
     */
    headline: ["Design", "and build light,", "clear products for", "every", "screen."],
    lead:
      "Lite is a free design system: tokens, accessible components, blocks and tools that match one to one in Figma and in code, for Web, iOS and iPadOS, macOS, Android and Windows.",
    getStarted: "Get started",
    browseComponents: "Browse components",
    stats: [
      { value: "59", label: "Web components" },
      { value: "5", label: "Platforms in one system" },
      { value: "1,253", label: "Icons from Lite Icons" },
      { value: "2", label: "Themes, Light and Dark" },
    ],
    stage: {
      label: "Lite components in use",
      signIn: {
        title: "Welcome back",
        text: "Sign in to continue to your workspace.",
        email: "Email",
        placeholder: "you@example.com",
        hint: "We only use it to sign you in.",
        remember: "Keep me signed in",
        submit: "Continue",
      },
      stats: { title: "Active users", period: "This week", value: "24,580", change: "+12.4%", compare: "vs last week", chart: "Visitors", legend: "This year" },
      settings: {
        title: "Notifications",
        toggles: ["Product updates", "Weekly summary", "Mentions and replies"],
        people: "3 people can edit",
        upload: "Uploading",
        saved: "Settings saved",
        dismiss: "Dismiss",
      },
    },
    start: {
      eyebrow: "Start here",
      title: "Two ways in, one system.",
      lead: "Designers start from a Figma kit. Developers add components with one command. Both read the same tokens.",
      design: {
        title: "Design",
        text: "Duplicate a Lite kit for your platform. Variables, text styles and components are ready, in Light and Dark.",
        link: "Open the Figma kits",
        layers: "Layers",
        tree: ["Sign in", "Header", "Field", "Button", "Footer"],
        primary: "Get started",
        secondary: "Learn more",
        variant: "Variant: Primary",
      },
      develop: {
        title: "Develop",
        text: "Add components and blocks to your project with the Lite CLI. You own the code, and every prop matches the Figma kit.",
        link: "Read the install guide",
        terminal: "terminal",
        commands: ["npx liteds add button", "npx liteds add dialog"],
        save: "Save",
        code: '<Button variant="primary">Save</Button>',
        tags: ["TypeScript", "Tailwind CSS v4", "Light and Dark", "WCAG 2.1 AA"],
      },
    },
    platforms: {
      eyebrow: "Components",
      title: "Native on every platform.",
      lead: "Each platform keeps its own controls, sizes and type ramp. Color, radius and spacing come from the same Lite tokens, so a product still feels like one product.",
      tabsLabel: "Platforms",
      kits: [
        { id: "web", tab: "Web", count: "59 components", title: "Lite Web UI Kit", text: "React and Tailwind. 59 components that match the code props one to one.", link: "Explore Web components", page: "components/web" },
        { id: "ios", tab: "iOS and iPadOS", count: "22 components", title: "Lite iOS and iPadOS UI Kit", text: "Shaped for iPhone and iPad: 44pt targets, the iOS and iPadOS type ramp and native controls.", link: "Explore iOS and iPadOS components", page: "components/ios" },
        { id: "macos", tab: "macOS", count: "24 components", title: "Lite macOS UI Kit", text: "Compact controls for the Mac: pop-up buttons, steppers and sidebars.", link: "Explore macOS components", page: "components/macos" },
        { id: "android", tab: "Android", count: "23 components", title: "Lite Android UI Kit", text: "Material-shaped controls with Lite color: FAB, chips and segmented buttons.", link: "Explore Android components", page: "components/android" },
        { id: "windows", tab: "Windows", count: "24 components", title: "Lite Windows UI Kit", text: "Fluent-shaped controls with Lite color: toggle switches, combo boxes and info bars.", link: "Explore Windows components", page: "components/windows" },
      ],
      demo: {
        save: "Save",
        saveChanges: "Save changes",
        continue: "Continue",
        email: "you@example.com",
        plan: "Choose a plan",
        notifications: "Notifications",
        beta: "Beta",
        day: "Day",
        week: "Week",
        month: "Month",
        automatic: "Automatic",
        hidden: "Show hidden files",
        calendar: "Add to calendar",
        updates: "Email me updates",
        newNote: "New note",
        sync: "Sync notes",
        off: "Off",
        startup: "Sync on startup",
        language: "Language",
        english: "English",
        volume: "Volume",
      },
    },
    foundations: {
      eyebrow: "Foundations",
      title: "Small set of tokens. Big range.",
      lead: "Color, type, layout, shape, elevation, materials, motion and icons are design tokens first. Change one and every component follows, in Figma and in code.",
      readMore: "Read more",
      cards: [
        { id: "color", title: "Color", text: "One blue accent on a calm neutral base, with semantic tokens for status. Every pair passes WCAG AA." },
        { id: "typography", title: "Typography", text: "Manrope in three weights, with line heights on the 4px grid and a ramp for every platform." },
        { id: "layout", title: "Layout", text: "A 4px spacing scale, 12, 8 and 4 column grids, and widths for reading, docs and pages." },
        { id: "shapes", title: "Shapes", text: "Soft corners from 4 to 16 and full round, a 1px line and one clear focus ring." },
        { id: "elevation", title: "Elevation", text: "Three light shadows for cards, menus and dialogs. Surfaces stay flat until they need to rise." },
        { id: "materials", title: "Materials", text: "Translucent sticky bars that softly blur what scrolls behind them, with a solid fallback. Menus and dialogs stay solid." },
        { id: "motion", title: "Motion", text: "Short, calm transitions from 100 to 250ms that never block the user. Reduced motion is respected." },
        { id: "iconography", title: "Iconography", text: "Lite Icons in stroke, solid and twotone, drawn on one grid so they sit right next to text." },
      ],
      typeSample: "Aa",
      typeMeta: "Manrope · 400 · 500 · 600",
      motion: ["Fast · 100ms", "Normal · 150ms", "Slow · 250ms"],
    },
    blocksTools: {
      eyebrow: "Blocks and tools",
      title: "Start from a block. Check it with a tool.",
      lead: "Ready-made sections for sign in, dashboards, settings and marketing pages, plus small browser tools for color, type and tokens.",
      blocks: {
        title: "Blocks",
        text: "Copy a whole section into your project, then make it yours. 30 blocks in six categories.",
        link: "Browse blocks",
        plans: [
          { name: "Starter", price: "$0", period: "/ month", features: ["Unlimited projects", "Community support"], action: "Get started" },
          { name: "Team", price: "$12", period: "/ month", badge: "Popular", features: ["Unlimited projects", "Shared libraries"], action: "Start trial" },
        ],
      },
      tools: {
        title: "Tools",
        text: "Free tools that run in your browser.",
        link: "See all tools",
        soon: "Soon",
        items: [
          { id: "palette-generator", title: "Palette generator", text: "A full scale from one color" },
          { id: "contrast-checker", title: "Contrast checker", text: "WCAG and APCA in one view" },
          { id: "type-scale", title: "Type scale", text: "Sizes and line heights that fit" },
          { id: "token-converter", title: "Token converter", text: "Figma Variables to CSS and more" },
          { id: "theme-editor", title: "Theme editor", text: "Tweak Lite tokens live" },
        ],
      },
    },
    news: {
      eyebrow: "What's new",
      title: "Fresh from the changelog.",
      link: "Read the changelog",
      items: [
        { tag: "Figma", date: "9 Dec 2026", isoDate: "2026-12-09", title: "Five Lite kits on Figma Community", text: "Web, iOS and iPadOS, macOS, Android and Windows, each with its own Foundations and components." },
        { tag: "Icons", date: "9 Dec 2026", isoDate: "2026-12-09", title: "Icons you can swap in seconds", text: "Every icon in a component is a local component in Iconography. Swap in any of 1,253 Lite Icons." },
        { tag: "Release", date: "8 Dec 2026", isoDate: "2026-12-08", title: "Lite Design System 0.0.0", text: "A new name, a new home and the first Lite tokens in code." },
      ],
    },
    ecosystem: {
      eyebrow: "The Lite ecosystem",
      title: "Icons and logos that fit right in.",
      lead: "Lite Icons and Lite Logos have their own sites, Figma files and plugins, and they use the same Lite tokens.",
      icons: { title: "Lite Icons", text: "1,253 icons on a 24px grid in Stroke, Solid and Twotone. Free, with a Figma plugin.", link: "Visit Lite Icons" },
      logos: {
        title: "Lite Logos",
        count: "2,516",
        countLabel: "brand logos in their own colors",
        tags: ["Icon", "Wordmark", "23 categories", "CC0 sources"],
        text: "Clean SVG logos of the brands you use, ready for Figma and React, with a Figma plugin.",
        link: "Visit Lite Logos",
        soon: "Coming soon",
      },
    },
    cta: {
      title: "Start building with Lite.",
      text: "Free for personal and commercial work, with credit. Pick a kit or add a component.",
      primary: "Get started",
      secondary: "Open the Figma kits",
    },
  },
  notFound: {
    eyebrow: "404",
    title: "This page could not be found",
    text: "Lite Design System is still being prepared. For now, everything is on the home page.",
    back: "Go to the home page",
  },
} as const;

export type Copy = typeof en;
