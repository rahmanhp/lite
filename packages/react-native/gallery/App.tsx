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
          {shown.length === 0 && Object.keys(demos).map((name) => <MenuRow key={name} role="button" onPress={() => setShown([name])}>{name}</MenuRow>)}
          {shown.map((name) => {
            const Demo = demos[name];
            return Demo && (
              <Box key={name} testID={name} gap={3}>
                <Text variant="caption" color="fgMuted">{name}</Text>
                <Demo />
              </Box>
            );
          })}
          {shown.length > 0 && !query.has("show") && <Button variant="secondary" onPress={() => setShown([])}>All components</Button>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
