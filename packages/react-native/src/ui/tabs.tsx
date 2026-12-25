import { shadow } from "@liteds/tokens-react-native";
import { createContext, useContext, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";

type Look = "line" | "pill";
const TabsContext = createContext<{ value: string; setValue: (value: string) => void } | null>(null);
const LookContext = createContext<Look>("line");

function useTabs() {
  const tabs = useContext(TabsContext);
  if (!tabs) throw new Error("The parts of tabs must be used inside <Tabs>.");
  return tabs;
}

export type TabsProps = BoxProps & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void };

/** Views of the same thing, one at a time. For the main parts of an app, use a BottomTabBar. */
export function Tabs({ value, defaultValue = "", onValueChange, ...props }: TabsProps) {
  const [now, setValue] = useControlled(value, defaultValue, onValueChange);
  return (
    <TabsContext.Provider value={{ value: now, setValue }}>
      <Box {...props} />
    </TabsContext.Provider>
  );
}

/** The row of tabs: `line` scrolls sideways when it is too long, `pill` shares the width. */
export function TabsList({ variant = "line", children, style, ...props }: BoxProps & { variant?: Look }) {
  const colors = useColors();
  return (
    <LookContext.Provider value={variant}>
      {variant === "pill" ? (
        <Box row role="tablist" gap={0.5} p={1} radius="lg" bg="muted" style={style} {...props}>
          {children}
        </Box>
      ) : (
        <Box style={style}>
          <Box h={1} bg="line" style={{ position: "absolute", bottom: 0, left: 0, right: 0 }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ minWidth: "100%", borderColor: colors.line }}>
            <Box row role="tablist" {...props}>
              {children}
            </Box>
          </ScrollView>
        </Box>
      )}
    </LookContext.Provider>
  );
}

export function TabsTrigger({ value, children, style, ...props }: PressableProps & { value: string; children: ReactNode }) {
  const tabs = useTabs();
  const look = useContext(LookContext);
  const colors = useColors();
  const on = tabs.value === value;
  const pill = look === "pill";
  return (
    <Pressable
      row
      align="center"
      justify="center"
      gap={2}
      h={pill ? 36 : 44}
      px={3}
      flex={pill ? true : undefined}
      radius={pill ? "md" : undefined}
      bg={pill && on ? "bg" : undefined}
      role="tab"
      aria-selected={on}
      onPress={() => tabs.setValue(value)}
      style={[pill ? on && { boxShadow: shadow.sm } : { borderBottomWidth: 2, borderColor: on ? colors.fg : "transparent" }, style]}
      {...props}
    >
      {content(children, { variant: "small", weight: "semibold", iconSize: 18, truncate: true }, on ? colors.fg : colors.fgMuted)}
    </Pressable>
  );
}

export function TabsContent({ value, ...props }: BoxProps & { value: string }) {
  return useTabs().value === value ? <Box pt={4} role="tabpanel" {...props} /> : null;
}
