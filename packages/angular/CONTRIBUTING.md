# The Angular package

React (`src/components/ui`, `src/components/blocks`) is the reference, as for every framework: read the first half of
[packages/vue/CONTRIBUTING.md](../vue/CONTRIBUTING.md) first. This page is about Angular only.

One file per component, `src/ui/<name>.ts`, and one per block, `src/blocks/<name>.ts`. `@/lib` is `src/lib`,
`@/components/ui` is `src/ui`. Angular 22, standalone, signals, no zone.js. The primitives (dialog, popover, menu, select,
tabs, slider…) are written here on top of `src/lib` (`overlay.ts`, `menu.ts`, `roving.ts`, `form.ts`), with Floating UI for
places, dnd-kit for dragging, Tiptap for the rich text editor and Cobe for the globe, all MIT.

| React                                     | Angular                                                                                                                 |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `<Button>`                                | the host is the root element: `<button liteButton>`. A `Directive` when it only adds to its element, else a `Component` |
| a component without a root of its own     | an element with `display: contents`: `<lite-kanban>`                                                                    |
| `className`                               | `class`, read through `input("", { alias: "class" })` and merged with `cn`                                              |
| `value` + `onValueChange`, `defaultValue` | `model()`: `[(value)]` or `[value]`                                                                                     |
| callback                                  | `output()`; an input `[onX]` only where the component acts on whether it is there                                       |
| a boolean that says a button exists       | `rateable`, `attachable`, `selectable`, `resolvable`… where React looks at the callback                                 |
| `ReactNode` prop                          | `Content` (`lib/render.ts`): text, `{ icon }`, a template, `{ template, context }`, a component, or a list              |
| list of `children`                        | `*liteItem="key"` on each, read with `contentChildren(Item)`                                                            |
| `asChild`                                 | two attributes on one element                                                                                           |
| Radix portal                              | `*litePortal` on the panel                                                                                              |

Easy to get wrong:

- `<ng-content>` is projected once. A template that shows it twice at the same time leaves the first place empty.
- An attribute that is also an input stays on the element: hide it with `"[attr.title]": "null"` in `host`. Attributes for the field
  inside go through `InnerAttrs` (`lib/attrs.ts`), and classes for a part inside need `passClass()`.
- `[attr.x]` never sets an input `x`. Angular says nothing about an attribute that matches no directive.
- Put a line break after `@let …;`: Prettier otherwise writes a stray `>` in front of the next tag.
- An input has no value yet in a field initializer: read it in `computed` or `linkedSignal`.
- A method handed on as a callback loses `this`: write it as an arrow function in a field.
- `effect` and `watch` run before the page shows the change. For focus, scrolling and measuring use `watchDrawn`.
- An effect tracks only what it reads before it returns, and nothing that a timer reads later.
- Angular keeps an array literal of a template: `[...list].reverse()` there turns the same array around on every check.
- `{{ a }}` on a line of its own keeps a space on both sides. Where that shows (`whitespace-pre`, two texts in a row), join
  the texts or put `<ng-container>{{ a }}</ng-container>` tight in its element.
- `autofocus` only works while the page loads: use `liteFocus`. Two buttons that trade places lose the focus: use one.
- Nothing emits after `destroy` (NG0953): check `destroyRef.destroyed` in a timer.
- Panels are not in the page the server makes. Read the screen only in `afterNextRender` or `afterRenderEffect`.
- Timers and observers end in `DestroyRef.onDestroy` or the cleanup of the effect.

```bash
npx tsx scripts/port/angular.ts ui/new-one blocks/new-one   # first draft from the Vue file; keeps existing files
npx ngc -p packages/angular                                  # types, templates too
npx vitest run --project angular                             # parity with React
npx ngc -p packages/angular/playground                       # the demos, for tests/parity/browser
npm run packages                                             # build to packages/angular/dist
```

`examples/<name>.ts` is the Angular tab of the docs. Names that the reader brings, such as `remove()`, stay undeclared there.
