/**
 * Every visible string of the site, in English (the site's only language for now). A later language gets a file
 * with the same shape (`Copy`) next to this one, so no string lives inside a component.
 */
export const en = {
  meta: {
    title: "Lite Design System — A free design system for every screen",
    description:
      "Lite Design System is a free design system: design tokens, accessible React, Vue, Svelte, Astro, Angular and React Native components, ready-made blocks, tools for designers and Figma kits for Web, iOS and iPadOS, macOS, Android and Windows that match the code one to one.",
    ogTitle: "Lite Design System — A free design system for every screen",
    ogDescription: "Tokens, accessible components, blocks and tools that match one to one in Figma and in code.",
    keywords: [
      "design system",
      "free design system",
      "React components",
      "Vue components",
      "Svelte components",
      "Angular components",
      "React Native components",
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
  /** The share image (`src/app/og.png/route.tsx`). */
  og: {
    badge: "Free",
    title: "Design and build light, clear products for every screen.",
  },
  footer: {
    ecosystem: "Lite ecosystem",
    soon: "coming soon",
    newTab: "(opens in a new tab)",
    credit: "Created by",
  },
  /** Site chrome (header, drawer, search, theme, footer) of the full site. */
  /** Short labels inside the decorative component previews on the Components pages. */
  site: {
    skip: "Skip to content",
    mainNav: "Main",
    docsNav: "Docs",
    search: {
      open: "Search the docs",
      placeholder: "Search the docs…",
      label: "Search pages",
      empty: "No pages found.",
      results: "Results",
      pages: "Pages",
      dialog: "Search",
    },
    findPage: { placeholder: "Find a page", label: "Find a page", empty: "No pages match." },
    theme: { toLight: "Switch to light theme", toDark: "Switch to dark theme", label: "Switch theme" },
    menu: { open: "Open menu", close: "Close menu" },
    /** How the platform modifier key is written in shortcut hints. */
    keys: { mac: "⌘", ctrl: "Ctrl" },
    figmaKit: "Figma kit",
    version: "Version",
    lastUpdated: (date: string, ago?: string | null) => (ago ? `Last updated ${date} · ${ago}` : `Last updated ${date}`),
    footer: {
      tagline: "A free design system for every screen: tokens, components, blocks and tools that match in Figma and in code.",
      columns: { docs: "Docs", resources: "Resources", ecosystem: "Lite ecosystem", legal: "Legal" },
      figmaCommunity: "Figma Community",
      license: "Free to use, not for resale",
    },
  },
  /** Docs page chrome. */
  docs: {
    home: "Home",
    breadcrumb: "Breadcrumb",
    onThisPage: "On this page",
    /** The title of a page that exists for every platform, in search results: "Button for Android". */
    metaTitle: (title: string, platform: string) => `${title} for ${platform}`,
    feedback: "Give feedback",
    discussions: "Ask in Discussions",
    openInFigma: "Open in Figma",
    /** The picker in the sidebar, and the tabs under the title of a page that exists for every platform. */
    platform: "Platform",
    platforms: "Platforms",
    catalog: {
      count: { components: ["component", "components"], blocks: ["block", "blocks"] },
      /** "14 components for the web." */
      total: (total: string, platform: string) => `${total} for ${platform}.`,
      /** What `total` calls a platform. */
      platforms: { web: "the web", ios: "iOS and iPadOS", macos: "macOS", android: "Android", windows: "Windows", "react-native": "React Native and Expo" },
      categories: (total: string, categories: number) => `${total} in ${categories} categories.`,
      seeAll: (total: number, category: string) => `See all ${total} in ${category}`,
      show: (category: string) => `Show ${category}`,
      headings: { components: "Components", blocks: "Blocks" },
      elsewhere: (category: string) => `${category} on other platforms`,
      elsewhereText: "Same category, built the way each platform does it.",
      loading: "Loading…",
    },
    /** Pages that are made from the code: a block, and a React Native component. */
    generated: {
      preview: "Preview",
      example: "Example",
      install: "Install",
      installBlock: "The command adds the block and the components it uses to your project.",
      installComponent: "The command adds the component to your project, so you can change it.",
      props: "Props",
      code: "Code",
      /** For a native platform, whose blocks come with the package and as code to copy. */
      nativeCode: { ios: "The block is in the Swift package. Copy its code when you want to change it.", macos: "The block is in the Swift package. Copy its code when you want to change it.", android: "The block is in the Gradle dependency. Copy its code when you want to change it.", windows: "The block is in the NuGet package. Copy its code when you want to change it.", "react-native": "The command adds the block to your project. This is the code you get." },
      more: (category: string) => `More in ${category}`,
      setUp: "Set up React Native first",
      drawing: (component: string) => `A drawing of the ${component} component.`,
    },
    /** Accessible name of the link icon next to a section heading, followed by the heading. */
    anchor: "Link to section",
    pager: { label: "Pages", prev: "Previous", next: "Next" },
    do: "Do",
    dont: "Don't",
    code: {
      copy: "Copy code",
      copied: "Copied",
      /** Header of a fenced code block, by its language. */
      languages: { bash: "Terminal", tsx: "TSX", jsx: "JSX", ts: "TypeScript", css: "CSS", json: "JSON", swift: "Swift", kotlin: "Kotlin", xml: "XAML", csharp: "C#", vue: "Vue", svelte: "Svelte", astro: "Astro", "angular-ts": "Angular" },
      /** Tabs on an example that is there for more than React; the pick is remembered for every page. */
      framework: "Framework",
      loading: "Loading the code…",
      failed: "The code did not load. Check your connection and open the page again.",
      /** Tabs on an install command; the pick is remembered for every page. */
      packageManager: "Package manager",
      packageManagers: { npm: "npm", pnpm: "pnpm", yarn: "yarn", bun: "bun" },
    },
    /** The live preview at the top of a component or block page. */
    frame: {
      views: "View",
      preview: "Preview",
      code: "Code",
      devices: "Device",
      theme: { light: "Light", dark: "Dark", toLight: "Show this preview in Light", toDark: "Show this preview in Dark" },
      legend: "Parts of the preview",
      open: (name: string) => `Open ${name}`,
      copyBlock: (title: string) => `Copy ${title} code`,
    },
    /** The buttons under the title and the Prompt section. */
    actions: {
      label: "Page actions",
      prompt: "Copy prompt",
      code: "Copy code",
      page: "Copy page",
      copied: "Copied",
      failed: "Could not copy. Try again.",
      openIn: "Open in",
      openWith: (app: string) => `Open the prompt in ${app}`,
      openedWith: (app: string) => `The prompt is copied too, in case ${app} opens empty.`,
      apps: { claude: "Claude", chatgpt: "ChatGPT", cursor: "Cursor", v0: "v0" },
      share: "Share",
      link: "Copy link",
      networks: { x: "X", linkedin: "LinkedIn", reddit: "Reddit", whatsapp: "WhatsApp", telegram: "Telegram", facebook: "Facebook" },
    },
    prompt: {
      title: "Prompt",
      component: (name: string) => `Paste it into your AI agent. It adds ${name} and puts it in place.`,
      block: "Paste it into your AI agent. It installs the block and puts it in place.",
    },
    /** The install box under the preview. `package` is the line under the command, before the package name. */
    install: { title: "Install", package: "Also in the package", manager: "Package manager" },
    /** Column names of the tables on a component page. */
    tables: {
      variants: ["Variant", "Use for"],
      props: ["Prop", "Type", "Default", "Description"],
      keys: ["Key", "What it does"],
      default: "Default:",
    },
    /** Sections of a block page. */
    blockPage: {
      install: "It copies the block and its components into your project, so you can change them.",
      used: "Components used",
      usedText: "They install with the block.",
      good: "Good to know",
      more: "More blocks",
      moreText: (category: string) => `Also in ${category}.`,
    },
    /** The props of the React Native version, in place of the Web ones when the visitor picks React Native. */
    nativeProps: {
      columns: { prop: "Prop", type: "Type", default: "Default" },
      required: "required",
      none: "—",
      /** Before and after the name of the component whose props this one takes too. */
      extends: ["Also takes the props of ", "."],
    },
  },
  home: {
    meta: {
      title: "Lite Design System — A free design system for every screen",
      description:
        "A free design system: design tokens, accessible React, Vue, Svelte, Astro, Angular and React Native components, ready-made blocks, tools for designers and Figma kits for Web, iOS and iPadOS, macOS, Android and Windows that match the code one to one.",
    },
    announcement: { badge: "New", text: "Five Lite UI Kits are now on Figma Community" },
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
      { value: "198", label: "Web components" },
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
        link: "Open the Lite UI Kits",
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
        commands: ["npx @liteds/cli add button", "npx @liteds/cli add dialog"],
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
        { id: "web", tab: "Web", count: "70 components", title: "Lite Web UI Kit", text: "React, Vue, Svelte, Astro, Angular and Tailwind. 70 components that match the code props one to one.", link: "Explore Web components", page: "components/web" },
        { id: "ios", tab: "iOS and iPadOS", count: "38 components", title: "Lite iOS and iPadOS UI Kit", text: "Shaped for iPhone and iPad: 44pt targets, the iOS and iPadOS type ramp and native controls.", link: "Explore iOS and iPadOS components", page: "components/ios" },
        { id: "macos", tab: "macOS", count: "40 components", title: "Lite macOS UI Kit", text: "Compact controls for the Mac: pop-up buttons, steppers and sidebars.", link: "Explore macOS components", page: "components/macos" },
        { id: "android", tab: "Android", count: "39 components", title: "Lite Android UI Kit", text: "Material-shaped controls with Lite color: FAB, chips and segmented buttons.", link: "Explore Android components", page: "components/android" },
        { id: "windows", tab: "Windows", count: "40 components", title: "Lite Windows UI Kit", text: "Fluent-shaped controls with Lite color: toggle switches, combo boxes and info bars.", link: "Explore Windows components", page: "components/windows" },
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
        on: "On",
        period: "Period",
        decrease: "Decrease",
        increase: "Increase",
        add: "Add",
        moreOptions: "More options",
        airplane: "Airplane mode",
        wifi: "Wi-Fi",
        darkTheme: "Dark theme",
        unread: "3 unread",
        loading: "Loading",
        plans: ["Free", "Pro", "Team"],
        appearance: ["Automatic", "Light", "Dark"],
        languages: ["English", "Indonesian", "Japanese"],
      },
    },
    foundations: {
      eyebrow: "Foundations",
      title: "Small set of tokens. Big range.",
      lead: "Color, type, layout, shape, elevation, materials, motion and icons are design tokens first. Change one and every component follows, in Figma and in code.",
      readMore: "Read more",
      cards: [
        { id: "color", title: "Color", text: "One blue accent on a calm neutral base, with semantic tokens for status. Every pair passes WCAG AA." },
        { id: "typography", title: "Typography", text: "Lite Sans in three weights, with line heights on the 4px grid and a ramp for every platform." },
        { id: "layout", title: "Layout", text: "A 4px spacing scale, 12, 8 and 4 column grids, and widths for reading, docs and pages." },
        { id: "shapes", title: "Shapes", text: "Soft corners from 4 to 16 and full round, a 1px line and one clear focus ring." },
        { id: "elevation", title: "Elevation", text: "Three light shadows for cards, menus and dialogs. Surfaces stay flat until they need to rise." },
        { id: "materials", title: "Materials", text: "Translucent sticky bars that softly blur what scrolls behind them, with a solid fallback. Menus and dialogs stay solid." },
        { id: "motion", title: "Motion", text: "Short, calm transitions from 100 to 250ms that never block the user. Reduced motion is respected." },
        { id: "iconography", title: "Iconography", text: "Lite Icons in stroke, solid and twotone, drawn on one grid so they sit right next to text." },
      ],
      typeSample: "Aa",
      typeMeta: "Lite Sans · 400 · 500 · 600",
      motion: ["Fast · 100ms", "Normal · 150ms", "Slow · 250ms"],
    },
    blocksTools: {
      eyebrow: "Blocks and tools",
      title: "Start from a block. Check it with a tool.",
      lead: "Ready-made sections for sign in, dashboards, settings and marketing pages, plus small browser tools for color, type and tokens.",
      blocks: {
        title: "Blocks",
        text: "Copy a whole section into your project, then make it yours. 132 blocks in sixteen categories.",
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
        { tag: "Figma", date: "19 Dec 2026", isoDate: "2026-12-19", title: "Five Lite UI Kits on Figma Community", text: "Web, iOS and iPadOS, macOS, Android and Windows, each with its own Foundations and components. Free to duplicate." },
        { tag: "Release", date: "18 Dec 2026", isoDate: "2026-12-18", title: "Lite Design System 0.0.0 is out", text: "Docs, web components, 20 blocks, five tools and the @liteds packages on npm." },
        { tag: "Icons", date: "9 Dec 2026", isoDate: "2026-12-09", title: "Icons you can swap in seconds", text: "Every icon in a component is a local component in Iconography. Swap in any of 1,253 Lite Icons." },
      ],
    },
    ecosystem: {
      eyebrow: "The Lite ecosystem",
      title: "Icons, logos and fonts that fit right in.",
      lead: "Lite Icons, Lite Logos and Lite Fonts each have their own site, built with the same Lite tokens.",
      icons: { title: "Lite Icons", text: "1,253 icons on a 24px grid in Stroke, Solid and Twotone. Free, with a Figma plugin.", link: "Visit Lite Icons" },
      logos: {
        title: "Lite Logos",
        count: "2,516",
        countLabel: "brand logos in their own colors",
        tags: ["Icon", "Wordmark", "23 categories", "CC0 sources"],
        text: "Clean SVG logos of the brands you use, ready for Figma and code, with a Figma plugin.",
        link: "Visit Lite Logos",
        soon: "Coming soon",
      },
      fonts: {
        title: "Lite Fonts",
        count: "3",
        countLabel: "font families that mix in one line of text",
        tags: ["Lite Sans", "Lite Mono", "Lite Serif", "Variable"],
        text: "Open-source fonts for interfaces, code and reading, for the web and for desktop. Lite uses Lite Sans and Lite Mono.",
        link: "Visit Lite Fonts",
      },
    },
    cta: {
      title: "Start building with Lite.",
      text: "Free for personal and commercial work, with credit. Pick a kit or add a component.",
      primary: "Get started",
      secondary: "Open the Lite UI Kits",
      /** Decorative floating components around the band (hidden from assistive tech). */
      floating: { avatar: "AP", badge: "New" },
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
