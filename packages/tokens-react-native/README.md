# @liteds/tokens-react-native

Lite Design System tokens for React Native and Expo: colors in Light and Dark, space, radius, type, shadows and motion.

```bash
npm install @liteds/tokens-react-native
```

```tsx
import { Text, View } from "react-native";
import { platform, space, text, useLiteColors } from "@liteds/tokens-react-native";

export function Card() {
  const colors = useLiteColors();
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: platform.radiusCard, padding: space[4] }}>
      <Text style={[text.body, { color: colors.fg }]}>Hello</Text>
    </View>
  );
}
```

- `useLiteColors()` follows the system; `lightColors` and `darkColors` are there when the app picks the theme itself.
- `platform` has the type sizes, icon sizes, corners, touch target and motion of the device: iOS, Android, macOS or Windows.
- `shadow.sm`, `md` and `lg` are `boxShadow` values (React Native 0.76 or later, New Architecture).
- `easing.out` and `easing.inOut` are the four numbers of a curve: `Easing.bezier(...easing.out)`.

Docs: https://litedesignsystem.vercel.app · License: see LICENSE (free for personal and commercial work, no reselling).
