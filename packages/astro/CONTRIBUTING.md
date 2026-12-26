# The Astro package

`@liteds/astro` has the same components, props, class names and markup as `@liteds/react`. Read the first half of
[packages/vue/CONTRIBUTING.md](../vue/CONTRIBUTING.md) first: it holds for every framework. This page is about Astro only.

## How the interactive parts work

A page needs no integration and no `client:*` directive. The server draws every component as HTML; the components that react
to people bring their own `<script>`, which Astro bundles once per page. There are three kinds:

| Kind | Which | How |
| --- | --- | --- |
| Static | Button, Card, Badge, Table, Field… | Plain `.astro`, no JavaScript |
| Behavior | Everything that holds markup of the page: Dialog, Sheet, Popover, Dropdown menu, Select, Tabs, Accordion, Command, Toast, Switch… | `.astro` on the headless parts in `src/lib/parts` (same names as Radix), with a small script without a framework (`behavior()` in `src/lib/browser`) |
| Data-driven | Everything drawn from data or with a lot of state: Data table, Kanban, Calendar, charts, AI chat… (125 components) | `preact.tsx` holds the component, `<Name>.astro` draws it on the server and wakes it up as a custom element, `<liteds-name>` |

Why: markup in a slot is finished HTML, so a component that holds it can't be drawn again by a framework, and a small script
is enough. Components that draw rows, points or messages again and again would be a framework written by hand without
Preact (MIT, 4 kB), and share their source with React. Preact is only loaded on pages that use one of them.

Blocks follow the same rule: a block without state is one `.astro` file; a block with state is `<Name>.tsx` (Preact) and
`<Name>.astro`, which draws it. Simple components also have a `preact.tsx`, because those blocks use them.

## The API on a page

| React | Astro |
| --- | --- |
| `className` | `class` |
| `onXChange` | Event `liteds:x-change` on the element, always sent. It bubbles; `preventDefault()` keeps the old value |
| Other `onX` | `onX` is a switch (it can also add a button, such as `onRetry`), the event is `liteds:x`. `event.detail` is the first argument, or a list when there are more |
| A callback that returns a promise | `event.waitUntil(promise)` |
| Element in a prop | Slot of the same name |
| Element inside data | Text, an SVG string from `@liteds/icons`, or `html("…")` |
| `value`, `open`, `checked`, `pressed` | `element.liteds.value` and so on: read and write, sends no event |
| New props | `element.liteds.update({ … })` on the data-driven components |
| `renderItem`, `renderCard`, `cell` | A function that runs on the server, once per item. Later items come through `update()` |
| `asChild` | `asChild`: the slot holds one element, which gets the attributes |
| `ref` to other elements (Animated beam) | A selector, such as `container="#box"` |

A function that can't work on the server throws an error that says what to do instead.

## Traps

- Astro draws a slot when it is reached, and a parent can't read its children: a part that gives something to its children
  uses `Provide.astro` (`src/lib/context.ts`, on `AsyncLocalStorage`; Cloudflare needs
  `nodejs_compat` for a compatibility date before `2026-08-04`).
- Scripts vanish from the installed package when `sideEffects` in `package.json` doesn't list them.
- Never import from `preact/compat` in an `.astro` file.
- `.tsx` files start with `/** @jsxImportSource preact */`, so a project can use React next to Lite.
- `src/lib/cn.ts` and `token-names.ts` are byte copies of the site's files. Prettier must not touch them.
- In the registry an Astro component is split (`split` in `src/lib/registry.ts`): `<name>` and `<name>-preact`, so adding
  Button doesn't bring Preact.

## Checks

```bash
npx vitest run --project astro                       # markup next to React, exports, all examples
npx astro check --root packages/astro                # types; also part of npm run typecheck
npx astro build --root packages/astro/preview        # gallery: /parts, /block/<Name>, /example/<name>
node packages/astro/preview/check.mjs                # presses the components in a browser
```

`check.mjs` needs the built gallery. `DIST=<folder>` points it at another build, such as a project with the package installed.
