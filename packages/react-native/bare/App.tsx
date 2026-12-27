import { useState } from "react";
import { ScrollView, TextInput } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Box } from "@/components/ui/box";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import { LiteProvider } from "@/lib/theme";
import { demos } from "./demos";

/** Type the name of a demo to see it. The flows in `flows` do the same on a simulator. */
export default function App() {
  const [name, setName] = useState("button");
  const Demo = demos[name.trim()];
  return (
    <SafeAreaProvider>
      <LiteProvider theme="light">
        <ToastProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
            <TextInput testID="name" value={name} onChangeText={setName} autoCapitalize="none" autoCorrect={false} style={{ height: 44, paddingHorizontal: 16, color: "black" }} />
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
              {Demo && <Box testID="demo" key={name}><Demo /></Box>}
            </ScrollView>
          </SafeAreaView>
          <ToastViewport />
        </ToastProvider>
      </LiteProvider>
    </SafeAreaProvider>
  );
}
