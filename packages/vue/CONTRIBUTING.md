# The Vue package, and how Lite is ported to another framework

React (`src/components/ui`, `src/components/blocks`) is the reference. `@liteds/vue` has the same components, props, class
names and markup, written the way a Vue developer expects. The first half of this page holds for every framework
(Svelte, Angular, Astro, React Native); the second half is Vue only.

## Shared by every framework

| Part | Where | For a new framework |
| --- | --- | --- |
| Styles | `@liteds/css`, `src/styles/lite.css` | Nothing: the class names are the same. A primitive library with its own CSS variables gets a fallback (`var(--radix-…, var(--reka-…))`) |
| Tokens in `cn` | `src/lib/cn.ts`, `src/lib/token-names.ts` | Copy both byte for byte to `packages/<framework>/src/lib` (a test compares them) |
| Reading the React source | `scripts/port/react.ts`, `names.ts` | Import them in a printer of its own, as `scripts/port/vue.ts` does |
| Registry | `SOURCES` in `src/lib/registry.ts` | Add an entry; the items are then at `/r/<framework>/<name>.json` |
| CLI | `FRAMEWORKS` in `packages/cli/index.mjs` | Add an entry: how a project is recognised, source folder, file names. Add it to `public/schema/config.json` too |
| Build | `scripts/build-packages.js` | Add a function that writes `packages/<framework>/dist`; add the name to `scripts/package-version.js` and `publish-npm.yml` |
| Tests | `tests/parity`, `vitest.config.mts` | Add a project with the framework's compiler, and a `parity.test.ts` like the one here |

The parity test is what makes a port trustworthy. It renders every block on the server in React and in the framework, brings
both to the same form (`tests/parity/markup.ts`) and compares them, checks that each component exports the same names, and
that shared data is equal. A type check alone let dozens of real mistakes through. Differences that come from the
primitive libraries are listed in `markup.ts`; add one only when both mean the same to the reader. `LIBRARY_BLOCKS` names the
four blocks that are only checked for rendering, with the reason.

The test sees the first render only. `tests/parity/browser` shows the same block or preview page in both frameworks, presses
every control in both and prints where the page differs. It is run by hand, because timers and library attributes always
leave some lines:

```bash
PARITY=react npx vite --config tests/parity/browser/vite.config.mts --port 4001
PARITY=vue npx vite --config tests/parity/browser/vite.config.mts --port 4002
npx tsx tests/parity/browser/compare.ts blocks/sign-in demos/inputs#calendar   # --ssr also checks hydration
```

Dragging and animation are looked at by eye.

Docs: each framework has an entry in `src/lib/frameworks.ts` and one example per Web component in its `examples` folder. The
docs pages then show a tab for it, and blocks load their code from `/code/<framework>/<block>.json`.

Rules:

- Same names: component, prop, variant, `data-slot`, class. Same words, in a `LABELS` object with a `labels` prop.
- A heavy library is a dependency only of the component that needs it. Without a version for the framework, use a free
  MIT equivalent or write that part.
- New dependencies are pinned to a version at least two weeks old.
- Once ported, the files belong to the framework: they are edited by hand, not generated again. A change to a React component is
  made in each framework in the same piece of work; the parity test fails when one is left behind.

## Vue

One folder per component, `src/ui/<name>/`: a `.vue` file for each part, `<name>.ts` for variants, labels, types and helpers, and
`index.ts`. Blocks are `src/blocks/<Name>.vue` with their example text in the file. Extra parts of a block start with the
block's name (`AppShellNav.vue`), because all blocks share one folder in a project. `@/lib` is `src/lib`, `@/components/ui`
is `src/ui`.

| React | Vue |
| --- | --- |
| `className` | `class`, taken as a prop (`class: className`) and merged with `cn` |
| `value`, `checked`, `pressed` + `onXChange` | `v-model` (`modelValue`, `update:modelValue`) |
| `open` + `onOpenChange` | `v-model:open` |
| `defaultValue`, `defaultChecked` | `default-value` |
| callback | event; a prop `onX` only where the component acts on whether it is there |
| `ReactNode` prop | the string prop and a slot of the same name |
| `renderX` | a scoped slot |
| `ReactNode` inside data | `VNodeChild`, shown with `RenderNode` |
| `asChild` | `as-child` (Reka UI `Primitive`) |
| Radix, Motion, React Flow, Tiptap, dnd-kit | Reka UI, motion-v, Vue Flow, `@tiptap/vue-3`, `@dnd-kit/vue` |
| cmdk, react-day-picker | written here (`ui/command`, `ui/calendar`) |

Easy to get wrong:

- New Nuxt and Vue projects turn on `noUncheckedIndexedAccess`, so `tsconfig.json` here does too: `list[0]` can be `undefined`. Write `!` where
  it can't be.
- An absent boolean prop is `false`. Give it `= undefined` where "not set" means something.
- A component with `v-if` / `v-else` roots needs `inheritAttrs: false` and `v-bind="$attrs"` on each root.
- A declared prop that is not used is swallowed: it no longer reaches the element.
- `$slots.x` is there even when its content is an empty `v-if`: use `isFilled($slots.x)` from `lib/children.ts`.
- Refs unwrap in templates, so `:is="Icon"`, never `Icon.value`. Numbers in `:style` get no `px`.
- A statement React runs while rendering becomes a `watch` or a `computed`.
- `{{ value }}` prints a `VNode` as JSON and crashes: show it with `RenderNode`, or `<component :is>`.
- `ref` on a component gives the component: use `elementOf()` from `lib/focus.ts`. `autofocus` only works while the page
  loads: use `v-focus`. React's `onFocus` and `onBlur` bubble: use `@focusin` and `@focusout`.
- Focus is lost when Vue moves or replaces the element that holds it. Call `keepFocus()` before rows change order, and make
  two buttons in `v-if` / `v-else` one button with changing props.
- An effect only follows what it reads right away, not what a timer or an observer reads later: read it first, or use `watch`.
- A bare `aria-hidden` becomes `aria-hidden=""`: write `aria-hidden="true"`. Keep the content of `<pre>` on one line.
- Reka UI names a popover after its trigger and leaves the focus outside when nothing in it can take it: use `openPanel()`.
  Its Select also tells when the same option is picked again.
- Native attributes come from `interface Props extends /* @vue-ignore */ ButtonHTMLAttributes`; generic components need the
  type inline in `defineProps`, or the declaration files break.

```bash
npx tsx scripts/port/vue.ts ui/new-one blocks/new-one   # first draft of a new React file; keeps existing files
npx tsx scripts/port/examples.ts                        # reads the examples of the docs; then vue.ts examples/<name>
npx vue-tsc -p packages/vue                             # types
npx vitest run --project vue                            # parity
npm run packages                                        # build to packages/vue/dist
```
