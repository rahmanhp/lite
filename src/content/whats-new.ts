/**
 * What each version brings, in a few plain words, for What's new and the section on Home. The versions and their dates
 * come from `CHANGELOG.md`, which has every change; a unit test fails when a version there has no entry here.
 */
export type Highlight = {
  title: string;
  /** One sentence, also on the card on Home. */
  text: string;
  items: readonly string[];
};

export const HIGHLIGHTS: Record<string, Highlight> = {
  "0.0.3": {
    title: "Lite on every platform",
    text: "Native apps, five more frameworks, and 144 new components with ready-made screens to go with them.",
    items: [
      "Native packages for iOS and iPadOS, macOS, Android and Windows, with components, blocks and tokens",
      "Lite for Vue, Svelte, Angular, Astro and React Native, beside React",
      "198 components and 132 blocks for the Web, now also for AI chat, AI agents, charts, data and effects",
      "A live preview on every component and block page, and a prompt to copy or open in Claude, ChatGPT, Cursor or v0",
      "Docs ordered by platform, with a Support page and a Legal section",
      "Lite Sans and Lite Mono, the new fonts of the Lite ecosystem, across the site and the Figma plugins",
      "Font switcher, a Figma plugin that changes the fonts of a whole file, is coming soon",
    ],
  },
  "0.0.2": {
    title: "Easier to install, easier to ask",
    text: "Install commands for your package manager, a place to ask questions, and the Lite License in every package.",
    items: [
      "Install commands for npm, pnpm, yarn and bun, and the docs remember which one you use",
      "Ask in Discussions and a feedback form on every docs page",
      "One version number for the site and all its npm packages",
      "The Lite License in every package: free for personal and commercial work, not for resale",
    ],
  },
  "0.0.1": {
    title: "A page for every component",
    text: "Live demos, usage and code for each component on every platform, and links to the five Lite UI Kits.",
    items: [
      "54 component pages for the Web, with live demos, states, Do and Don’t, accessibility and props",
      "93 component pages for iOS and iPadOS, macOS, Android and Windows",
      "Five Lite UI Kits on Figma Community, free to duplicate, each linked from the site",
    ],
  },
  "0.0.0": {
    title: "Lite is out",
    text: "The first full release: docs, web components, 20 blocks, five tools and the @liteds packages on npm.",
    items: [
      "Docs for every foundation, component and block, with search and live examples",
      "Web components in React, 20 blocks and five tools that run in your browser",
      "npm packages @liteds/tokens, @liteds/css, @liteds/react and the liteds CLI",
      "Light and Dark that follow your system setting",
    ],
  },
};
