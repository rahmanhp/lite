# Website standard

How the websites of the Lite ecosystem are built and behave. Lite is the example; Lite Fonts, Lite Icons and Lite Logos link
here instead of keeping a copy, and note only where they differ. Shared rules for the work itself are in
[RULES.md](../RULES.md), and Vercel's limits in [VERCEL-LIMITS.md](VERCEL-LIMITS.md).

A site takes over what fits its product. Where this page says "component", read "icon", "logo" or "font".

## Addresses

- The section first, then the platform: `/components/<platform>/<category>/<name>`, `/blocks/<platform>/…`,
  `/setup/<platform>`. Every platform has its own address, so search engines find each one.
- Every section and category has a page of its own (`/language`, `/components/web/actions`): one sentence, then a card or a link
  for each page inside. Never a redirect to the first page, and never a name in the breadcrumb or sidebar that is not a link.
- `/components` and `/blocks` open the platform picked last, otherwise Web.
- An address that changes gets a redirect in `vercel.json`.
- Platforms in this order: Web, iOS and iPadOS, macOS, Android, Windows, React Native and Expo. Categories are the same on
  every platform.

In code: `src/content/docs/nav.ts`, `src/lib/platforms.ts`, `npm run nav`.

## Finding the way

- **Header.** The same on every page: logo, version, the sections, search, theme and the Figma kit button. The section of the
  page is marked. Up to 1024px the sections move into the drawer.
- **Sidebar.** Icons on the main items, none on the categories of components and blocks. One separate section holds, in this
  order: the platform picker, Setup (a page, no chevron), Components, Blocks. After Resources come
  Support, Legal and the Lite ecosystem.
- **Support.** One page at `/support`: report a bug, request something, ask a question, report a security problem in private, and
  the PayPal link. In the sidebar and the footer, not in the header.
- **Legal.** License, terms and privacy are a section of their own, at `/legal/…`, in the sidebar and the footer, not in the header.
- **Footer.** Four columns: Explore (the main sections and Support), Resources, Lite ecosystem, Legal.
- **Section and category.** The name is a link and the chevron opens the list. Their hover areas have a gap of 1 to 2px.
- **Platform.** The pick is remembered on every page, in the cookie `liteds-platform`, which the privacy page names. Tabs under
  the title show the same page on another platform.
- **Breadcrumb** without the platform; every name in it is a link, except the page itself. **Previous and Next** at the bottom of every page.
- **No on-screen keyboard by itself.** On touch, opening the search or the menu puts the focus on the dialog, never in a text field;
  a tap on the field does. "Find a page" in the menu is never focused by itself, on any device. With a mouse or a keyboard the
  search is ready to type in (`src/lib/keyboard.ts`).
- **Search** with ⌘K or Ctrl K, "Find a page" in the sidebar with `/`, and "On this page" for the sections.

In code: `src/components/site/`, `src/components/docs/platform-tabs.tsx`.

## The page of a component or block

In this order:

1. Title, one sentence, platform tabs.
2. Actions: Copy prompt, Copy code, Open in Claude, ChatGPT, Cursor and v0 (v0 for Web only), Copy page, Share.
3. Preview and Code.
4. Install, for each framework or platform package.
5. When to use, and what to pick instead. A block has "Components used" and "Good to know" here.
6. Variants, sizes, states, Do and don't.
7. Prompt.
8. Props, all of them. Keyboard and accessibility.
9. More components or blocks of the category.

**Preview**

- It shows real use, with every variant in one example. Pointing at a part tells what it is; on touch screens a legend does.
- Device choices are text without icons, to the left of the Light and Dark button, and are hidden on the Code tab.
- The Light and Dark button changes only that preview.
- Web previews work. Native ones are pictures, and a note says so.

**Share.** The networks are normal links. A window opened by a script gets blocked in some browsers.

In code: `src/components/docs/{live-preview,preview-frame,sections,page-actions}.tsx`, texts in
`src/content/{previews,component-pages,native-pages,block-pages}.ts`.

## Motion

- None on Home. Soft in the docs: a mark that slides, a check that pops.
- Lively motion belongs in the previews of components that are animated themselves.
- Everything stands still when the device asks for less motion.

In code: `src/components/site/motion.tsx`.

## Scroll bars

- Invisible at rest. A thin, half transparent bar floats over the content while people scroll or point at the area.
- It takes no room, so nothing changes its width. Wheel, touch, keyboard and dragging keep working.
- This is for the website only. Components that people install keep the scroll bars of the browser.

In code: `src/lib/scroll-bars.ts`, mounted by `src/components/site/scroll-bars.tsx`, and `globals.css`. The windows of the Figma
plugins use the same bars (`figma-plugins/shared/ui.ts` and `ui.css`).

## Look and words

- Lite tokens only, Light and Dark, following the device until the visitor picks one.
- Set in Lite Sans and Lite Mono, with Lite Icons.
- Home has a plain background: no gradient or glow behind the hero.
- The docs sidebar has the side padding of the header (32px, 20px on phones), so its content lines up with the logo.
- English, in plain words. Every visible text lives in `src/content/`.
- The products are named in this order: Lite, Lite Fonts, Lite Icons, Lite Logos.

## Speed

- A static export without anything that runs per request.
- `prefetch={false}` in long lists, and no list of all pages in the props of a client component.
- Previews on Vercel only for a push whose last commit has `[preview]`. AI crawlers are blocked, search engines are not.

The steps are in [VERCEL-LIMITS.md](VERCEL-LIMITS.md).

## Always true

- No page scrolls sideways, from 375 to 1440px.
- axe finds nothing (WCAG 2.1 A and AA), in Light and Dark. What scrolls can be reached with the keyboard.
- A new address gets into `ROUTES` in `tests/e2e/helpers.ts`, so both are checked on it.
