# The React Native package

React (`src/components/ui`, `src/components/blocks`) is the reference for names, props and words. The look, the sizes and the
gestures come from the native Lite components for iOS and Android. What every framework shares is in
[packages/vue/CONTRIBUTING.md](../vue/CONTRIBUTING.md); this page is about what is different here.

| Folder | What |
| --- | --- |
| `src/ui`, `src/lib` | The components. Published as `@liteds/react-native` and copied by the CLI |
| `src/blocks` | The blocks. Only copied by the CLI |
| `examples` | The code of the React Native tab on the component pages, as short as the React one (not compiled) |
| `gallery` | A private Expo app that shows everything, with its own lockfile. The type check, the tests and the build use its packages |
| `bare` | Makes a new app without Expo with everything in it. The workflow react-native.yml builds it for iOS and Android and films the gestures |
| `__tests__` | Jest tests, run from `gallery` for iOS and Android |

```bash
node -e 'require("./scripts/build-packages.js").reactNative()'   # the tokens, once, from the root
cd packages/react-native/gallery && npm ci
npx expo start          # look at it on a phone, a simulator or the web
npm run typecheck
npx jest                # or: npx jest demos
npm run bundle          # does Metro find everything for iOS and Android?
```

## Rules

- There is no CSS. `Box`, `Text`, `Pressable` and `Icon` take layout props in Lite steps (1 is 4 dp) and colors by name.
- A string is only allowed inside `Text`. Components that take text use `content()`, which wraps it. Prettier can leave a
  `{" "}` between two elements, which crashes; the demo tests find it.
- Everything that moves asks `useStill()` or `useMoving()` first, for people who want less motion.
- What the web shows on hover opens with a long press. Dragging always has a way with screen reader actions.
- A library belongs only to the component that needs it. It must be free, MIT and at least two weeks old. A native one is a
  peer dependency, because Expo decides its version.
- `audio-player`, `video-player` and `web-preview` are not in the index: importing them needs their package.
- `Image` can't show an SVG data URI. Demo pictures are PNG files in `public/demo`.

## Registry and CLI

`cn` holds `theme.tsx`, and every other file of `src/lib` is an item of its own (`lib-motion`), so an app only gets what it
uses. Native packages have no version in the registry: the CLI installs them with `npx expo install`.

## Props in the docs

`props.json` holds the props of every component, read from the source with `npx tsx scripts/build-react-native-props.ts` from the
root. Run it after a change of a prop, a start value or a comment above a prop; a unit test tells when you forget. The component
pages show it to people who picked React Native.

## Left out

What only fits a pointer, a wide screen or a website has no version here. The list is `NOT_ON_A_PHONE` in
`scripts/__tests__/packages.test.ts`. The docs show no React Native tab for those.

The blocks started as a draft from `scripts/port/react-native.ts` and were then finished by hand: never run it over them with
`--overwrite`.
