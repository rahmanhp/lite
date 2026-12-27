# @liteds/react-native

Lite Design System components for React Native and Expo: 179 accessible components in Light and Dark, with native gestures and
animations.

```bash
npx expo install @liteds/react-native react-native-gesture-handler react-native-reanimated react-native-worklets react-native-safe-area-context react-native-svg
```

```tsx
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Button, LiteProvider } from "@liteds/react-native";

export default function App() {
  return (
    <SafeAreaProvider>
      <LiteProvider>
        <Button onPress={() => {}}>Save changes</Button>
      </LiteProvider>
    </SafeAreaProvider>
  );
}
```

- `LiteProvider` follows the system; set `theme` to `light` or `dark` to choose, `colors` for your own colors and `fonts` for
  Lite Sans and Lite Mono (`@liteds/fonts-react-native`).
- Import one component with its path, such as `@liteds/react-native/button`. Some need one more package and are only there:
  `/audio-player` (`expo-audio`), `/video-player` (`expo-video`) and `/web-preview` (`react-native-webview`).
- Copying text needs `expo-clipboard`, or `@react-native-clipboard/clipboard` without Expo.
- It needs React Native 0.81 or later with the New Architecture. Without Expo, add the Babel plugin of `react-native-worklets`.

Rather have the code in your app, or want the 98 blocks? Use `npx @liteds/cli init` and `npx @liteds/cli add button`.

Docs: https://litedesignsystem.vercel.app · License: see LICENSE (free for personal and commercial work, no reselling).
