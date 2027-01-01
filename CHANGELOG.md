# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [0.0.3](https://litedesignsystem.vercel.app) (2027-01-01)

### Features

* Lite components for native apps, on the system's own controls and in Light and Dark: 159 for iOS and iPadOS and 164 for macOS in SwiftUI (`LiteDSComponents`), 161 for Android in Jetpack Compose (`io.github.rahmanhp:liteds-components`) and 162 for Windows in WinUI 3 (`LiteDS.Components`)
* Lite blocks for native apps, whole screens built from those components for sign-in, onboarding, settings, screen states, AI chat, AI agents, records, billing, shopping, projects, files, media and more, in Light and Dark: 99 for iOS and iPadOS and 110 for macOS in SwiftUI (`LiteDSBlocks`), 100 for Android in Jetpack Compose (`io.github.rahmanhp:liteds-blocks`) and 110 for Windows in WinUI 3 (`LiteDS.Blocks`)
* Lite tokens as native packages: `LiteDS` for Swift, `io.github.rahmanhp:liteds-tokens` for Android, `LiteDS.Tokens` for Windows and `@liteds/tokens-react-native` for React Native
* The 646 native component pages show the code with the Lite packages, and each platform page shows how to set them up
* 16 AI chat components, from Prompt input and Conversation to Tool call, Approval and Sources, for the Web and for native apps on iOS and iPadOS, macOS, Android and Windows, each with its own page and live demos on the Web
* 112 new blocks for the Web, 132 in all: settings, screen states, AI chat, AI agents, analytics, collaboration, shop, billing and content each get their own page, and there is more for sign-in, onboarding, data, marketing and the app around it
* 23 new inputs, for the Web and for native apps on iOS and iPadOS, macOS, Android and Windows, from Number, Password, Phone and Tag input to Time, Color, Emoji and People picker, Rich text editor, Signature pad, Transfer list and Split button, each with its own page
* 24 new components for data and working together, for the Web and for native apps on iOS and iPadOS, macOS, Android and Windows, from Kanban, Gantt, Event calendar, Editable grid and File manager to Audio and Video player, Comment thread, Live cursors and Version history, each with its own page
* 16 chart components, for the Web and for native apps on iOS and iPadOS, macOS, Android and Windows: Area, Bar, Donut, Sparkline, Radar, Radial, Scatter, Heatmap, Funnel, Gauge, Treemap, Waterfall, Sankey, Candlestick, Bullet and Box plot, with values on hover, on touch and with the arrow keys, and every number for screen readers
* The five Lite UI Kits have every component and block of their platform: 198 and 132 for the Web, 159 and 99 for iOS and iPadOS, 164 and 110 for macOS, 161 and 100 for Android, and 162 and 110 for Windows. They use Lite Sans and Lite Mono; the Figma kits page says how to install the fonts
* 18 components for AI agents and media, such as Plan, Task list, Run timeline, Diff viewer, Terminal, Voice input, Image generation and Workflow canvas, for the Web and for native apps on iOS and iPadOS, macOS, Android and Windows, each with its own page
* 21 components for navigation, overlays and feedback, for the Web and for native apps on iOS and iPadOS, macOS, Android and Windows, such as Tree view, Page header, Dock, Lightbox, Coachmark, Notification center, Filter builder, Image cropper, Swipe row and Theme toggle, each with its own page
* 26 components for effects and landing pages on the Web, such as Marquee, Bento grid, Text reveal, Typewriter, Animated beam, Border beam, Particles, Confetti, Globe, Device mock and Testimonial card, each with its own page and live demos. All of them respect the reduced motion setting. 24 of them are also in the native packages, on the systems where they make sense
* Lite for Vue: `@liteds/vue` has all 198 Web components with the same names and props as React, and `npx @liteds/cli add` copies the components and the 132 blocks into a Vue or Nuxt project
* Lite for Svelte: `@liteds/svelte` has all 198 Web components for Svelte 5 with the same names and props as React, and `npx @liteds/cli add` copies the components and the 132 blocks into a Svelte or SvelteKit project
* Lite for Astro: `@liteds/astro` has all 198 Web components with the same names and props as React, with no integration to set up and JavaScript only where a component needs it, and `npx @liteds/cli add` copies the components and the 132 blocks into an Astro project
* Lite for Angular: `@liteds/angular` has all 198 Web components as standalone, signal-based parts with the names and look of the React ones, and `npx @liteds/cli add` copies the components and the 132 blocks into an Angular project. Every code example in the docs has an Angular tab
* Lite for React Native and Expo: `@liteds/react-native` has the 179 components that fit a phone or a tablet, with the names of the React ones, native gestures and animations, and Light and Dark. `npx @liteds/cli add` copies them and 98 blocks into an app with Expo or without it. The code examples in the docs have a React Native tab, and the props below them follow it
* The docs are ordered by platform: Web, iOS and iPadOS, macOS, Android, Windows and React Native each have their own components and blocks in the same categories, at addresses such as `/components/web/actions/button`. Old links still work
* The header shows the sections on every page and marks the one you are in
* A Support page: report a bug, request a component, ask a question, report a security problem or support Lite
* License, Terms of use and Privacy have a section of their own, Legal, at `/legal`. Old links still work
* Language, Practices and Resources have their own page with links to everything inside, so every name in the sidebar and the breadcrumb leads somewhere
* A new sidebar with icons, where Setup, Components and Blocks follow the platform you pick, and tabs under each title that show the same page on another platform. The site remembers your platform
* On every component and block page: copy a prompt for your AI agent, the code or the whole page, open the prompt in Claude, ChatGPT, Cursor or v0, and share the page
* Scroll bars float over the content and show only while you scroll or point at the area, so nothing changes its width
* Soft motion in the docs, which stays off when your device asks for less motion
* Every component and block page has a live preview: pick a device, switch the theme of that box only, and point at a part to see what it is and when to use it
* `loading` on Button, and `loading`, `open` and `onOpenChange` on Split button, in every framework
* `data-theme="light"` or `data-theme="dark"` works on any element, so one part of a page can have its own theme
* Longer durations and springs in the motion tokens
* The site, the Lite logo and the Figma plugins are set in Lite Sans and Lite Mono, the new fonts of the Lite ecosystem
* The Figma plugins page shows a plugin on its way, Font switcher (coming soon): find every font in a file, change one or more into another with the weights matched, and redraw text that still shows old letters
* Links to Lite Fonts in the footer, the docs sidebar and the Lite ecosystem section on Home

### Bug Fixes

* On Home, the header no longer runs off the page between 1025 and 1326px wide, so search and the Figma kit button stay in view
* Opening the search or the menu by touch no longer brings up the on-screen keyboard, also on phones that present themselves as a computer
* Holding a finger on a button no longer selects its words, and Safari on iPhone no longer zooms in when people tap a field
* The token tables of the native components match what the components use, such as the outline of a checkbox and the color of a selected tab

## [0.0.2](https://litedesignsystem.vercel.app) (2026-12-24)

### Features

* Install commands in the docs come in tabs for npm, pnpm, yarn and bun, and remember the one you pick on every page
* Every docs page has Ask in Discussions beside Give feedback, which now opens a form on GitHub
* Package names in the docs link to the page that explains them, also on Lite Icons and Lite Logos
* The npm packages now carry the same version as this site
* Lite and its packages are free for personal and commercial work and may not be resold: the packages now carry the Lite License instead of MIT, and the License page links to the full text

### Bug Fixes

* Tabs and search fields no longer draw a blue ring or a gray tint when clicked or focused
* The underline of the selected tab no longer sticks out 1px below the Line tabs, which could show scrollbars on Windows
* In Calendar and Date Picker, a selected day stays blue on hover, so its number stays readable
* Long code names and token labels in the docs wrap on small screens instead of making tables scroll sideways
* Older browsers show the Lite icon instead of a blank one

## [0.0.1](https://litedesignsystem.vercel.app) (2026-12-19)

### Features

* Every component has its own page: 54 for the Web, with live demos, variants, states, Do and Don't, accessibility and the props in code, and 93 for iOS and iPadOS, macOS, Android and Windows, with the native control it uses, variants, usage, Do and Don't, platform accessibility, the Lite tokens to style it and a code sample
* The Components pages follow the Figma design: platform cards with previews, platform tabs and a drawn tile for every component, each linked to its page
* Each Lite UI Kit links to its file on Figma Community, and the site lists all 54 Web components and all 18 `@liteds` packages
* Code samples in Swift, Kotlin, XAML and C# are highlighted

### Bug Fixes

* On this page marks the section you are reading from the top of the page; before, it marked Content, and its Content link jumped to the top
* On phones, search and the menu no longer open the keyboard by themselves, and keyboard shortcut hints are hidden

## [0.0.0](https://litedesignsystem.vercel.app) (2026-12-18)

### Features

* Lite Design System is out: a free design system with design tokens, accessible React components, ready-made blocks, tools for designers and Figma kits for Web, iOS and iPadOS, macOS, Android and Windows that match the code one to one
* A new Home and docs in eight sections: Get Started, Language, Foundations, Components, Blocks, Practices, Tools and Resources, with a sidebar, search (⌘K or Ctrl+K, or / in the sidebar) and an On this page outline
* The Lite web components in React and 20 blocks, ready to copy into your project or install from npm
* Five tools that run in your browser: Contrast Checker, Type Scale, Palette Generator, Theme Editor and Token Converter
* npm packages `@liteds/tokens`, `@liteds/css`, `@liteds/react` and the `liteds` CLI, which adds components and blocks to your project from the Lite registry
* Every foundation from the Lite Figma file as design tokens, for the web and for iOS, macOS, Android and Windows
* The Lite logo, favicon and share image, following Light and Dark, with links to Lite Icons and Lite Logos
