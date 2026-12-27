import { liteMono } from "@liteds/fonts-react-native/mono";
import { liteSans } from "@liteds/fonts-react-native/sans";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { LiteProvider, useLiteTheme } from "@/lib/theme";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { MenuRow } from "@/lib/menu";
import { Text } from "@/components/ui/text";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import { demos } from "./demos";

const FONTS = { sans: "LiteSans", mono: "LiteMono" };
/** What a finger has to judge: shown first. */
const TOUCH = [
  "swipe-deck", "swipe-row", "swipe-to-confirm", "hold-to-confirm", "sortable-list", "kanban", "slider", "image-compare", "image-cropper",
  "lightbox", "carousel", "signature-pad", "keypad", "rating", "color-picker", "gantt", "globe", "sheet", "morphing-dialog", "toast", "rolling-number",
  "text-morph", "animated-list", "confetti",
];
const GROUPS = { "Gestures and motion": TOUCH, "All components": Object.keys(demos).filter((n) => !n.startsWith("block-")), Blocks: Object.keys(demos).filter((n) => n.startsWith("block-")) };
/** On the web the address picks what to show, for screenshots: `?show=button,card&theme=dark`. */
const query = new URLSearchParams(Platform.OS === "web" ? (globalThis as unknown as { location: { search: string } }).location.search : "");

export default function App() {
  const [loaded] = useFonts({ ...liteSans, ...liteMono });
  if (!loaded) return null;
  return (
      <SafeAreaProvider>
        <LiteProvider theme={(query.get("theme") as "light" | "dark" | null) ?? "system"} fonts={FONTS}>
          <ToastProvider>
            <Gallery />
            <ToastViewport />
          </ToastProvider>
        </LiteProvider>
      </SafeAreaProvider>
  );
}

function Gallery() {
  const { colors, dark } = useLiteTheme();
  const [shown, setShown] = useState(query.get("show")?.split(",") ?? []);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style={dark ? "light" : "dark"} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 24 }}>
          {shown.length === 0 &&
            Object.entries(GROUPS).map(([title, names]) => (
              <Box key={title}>
                <Text variant="h4" style={{ paddingHorizontal: 12 }}>{title}</Text>
                {names.map((name) => <MenuRow key={name} role="button" onPress={() => setShown([name])}>{name}</MenuRow>)}
              </Box>
            ))}
          {shown.length > 0 && !query.has("show") && <Button variant="secondary" self="start" onPress={() => setShown([])}>Back to the list</Button>}
          {shown.map((name) => {
            const Demo = demos[name];
            return Demo && (
              <Box key={name} testID={name} gap={3}>
                <Text variant="caption" color="fgMuted">{name}</Text>
                <Demo />
              </Box>
            );
          })}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
