# The Svelte package

React (`src/components/ui`, `src/components/blocks`) is the reference. `@liteds/svelte` has the same components, props, class
names and markup, written the way a Svelte 5 developer expects: runes, snippets and `bind:`. What every framework shares (tokens,
registry, CLI, build, tests, docs) is in [packages/vue/CONTRIBUTING.md](../vue/CONTRIBUTING.md); this page holds what is Svelte only.

One folder per component, `src/ui/<name>/`: a `.svelte` file for each part, `<name>.ts` for variants, labels, types and helpers,
`*.svelte.ts` for code with runes, and `index.ts` with named exports. Blocks are `src/blocks/<Name>.svelte` with their example text in
the file; extra parts start with the block's name, because all blocks share one folder in a project. `@/lib` is `src/lib`,
`@/components/ui` is `src/ui`.

| React | Svelte |
| --- | --- |
| `className` | `class`, merged with `cn` |
| `onClick` and other events of an element | `onclick`: lowercase. The component's own callbacks keep their names, such as `onSend` |
| `onChange` of a text field | `oninput` |
| `value` + `onValueChange`, `open` + `onOpenChange` | `bind:value`, `bind:open`: `value = $bindable(defaultValue)`; the callback is still called |
| `ref` | `bind:ref`, typed with `WithRef<Props, "button">` |
| `ReactNode` prop | `RenderNode` (`lib/node.ts`): text, a snippet, or `[snippet, value]` in lists. Show it with `<Render node={…} />` |
| `renderX={(item) => …}` | `Snippet<[item]>` |
| `asChild` | a `child` snippet: `{#snippet child({ props })}<a {...props}>…</a>{/snippet}`. Where the component adds content of its own it also gets `children` |
| children that React counts or copies (Carousel, AnimatedList, OrbitRing) | `items` and a `children` snippet that gets each one |
| children that must be text (TextReveal, TextMorph, TextScramble) | a `text` prop |
| hooks | functions that take getters and return an object with `current`, such as `useActiveSection(() => ids).current` |
| context | `createContext()` from `lib/context.ts`; the value is a function, so it stays up to date |
| Radix, React Flow, Tiptap, dnd-kit, react-resizable-panels | Bits UI, Svelte Flow, `@tiptap/core`, `@dnd-kit/svelte`, PaneForge |
| react-day-picker | written here (`ui/calendar`) |

Easy to get wrong:

- A value read right after it was set is the new one. React still has the old one.
- A `key` on one element, which makes React draw it again so its animation plays, is `{#key value}`. In a list, a key with the value in it does the
  same: leave the value out when the element should stay.
- A variable named `state` breaks `$state`.
- `{...rest}` on an element without content swallows `children`: take `children` out of the props and render it.
- A `class` after `{...props}` replaces the one in it: `class={cn(props.class, "…")}`.
- A value that changes while the list renders (`at += …`) becomes a `$derived.by` that returns the whole list.
- An input keeps what was typed, also when the handler turns it down. Set `field.value` back yourself, as `NumberInput` does.
- Svelte drops spaces at the start and end of an element: write `{" "}`. In `<pre>` every line break counts, so keep it on one line.
- Focus is lost when the element that holds it is replaced. Make two buttons in `{#if}` / `{:else}` one button with changing props.
- `value = $bindable(defaultValue)` throws when an empty (`undefined`) value is bound. Where a value can be empty, use `$bindable()` and set the default after the props, as `DatePicker` does.
- A spread that changes (`{...derived}`) resets what a component keeps itself in a `$bindable` prop: bind that prop.
- Moving a row takes the focus from it: call `keepFocus` from `@/lib/focus` first.
- A snippet inside data shows with `<Render node={…} />`. `{value}` passes the type check and fails in the browser.
- Numbers in `style:` get no `px`. `style:` and `class:` do not work on components.
- The server leaves out the `value` of a `<textarea>` when it comes from a spread: pass it by name.
- Bits UI: `modal={false}` is `preventScroll={false}`, an anchor is `customAnchor`, and its CSS variables start with `--bits-`.
- "Expression produces a union type that is too complex": spread `{...rest as object}`.

```bash
npx tsx scripts/port/svelte.ts ui/new-one blocks/new-one   # first draft of a new React file; keeps existing files
npx tsx scripts/port/svelte.ts examples/new-one            # first draft of its docs example, in packages/svelte/examples
npx svelte-check --tsconfig ./tsconfig.json                # types, from packages/svelte
npx vitest run --project svelte                            # parity
npm run packages                                           # build to packages/svelte/dist
npx prettier --plugin prettier-plugin-svelte --config packages/svelte/.prettierrc --write packages/svelte/src
```
