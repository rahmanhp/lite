import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Pressable } from "@/components/ui/pressable";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useLiteTheme } from "@/lib/theme";

/** Example content: replace it with your own. */
const content = {
  title: "Appearance",
  lead: "How the app looks on this device.",
  theme: "Theme",
  themes: { system: "System", light: "Light", dark: "Dark" },
  size: "Text size",
  sizes: { small: "Small", default: "Default", large: "Large" },
  density: "Compact lists",
  densityText: "Fit more rows on the screen.",
  preview: "Preview",
  rows: [
    { title: "Website redesign", text: "Due 12 January" },
    { title: "Mobile app", text: "Due 3 February" },
  ],
} as const;
const SIZE = { small: "caption", default: "small", large: "body" } as const;
type Size = keyof typeof SIZE;

/** Theme, text size and density, with a preview that follows each choice before it is used. */
export function AppearanceSettings() {
  const [size, setSize] = useState<Size>("default");
  const [theme, setTheme] = useState("system");
  const [compact, setCompact] = useState(false);
  return (
    <Card w="100%" maxW={640} gap={6} p={4}>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box gap={2}>
        <Text variant="small" weight="medium">
          {content.theme}
        </Text>
        <RadioGroup row gap={2} aria-label={content.theme} value={theme} onValueChange={setTheme}>
          {Object.entries(content.themes).map(([value, label]) => (
            <Pressable
              key={value}
              flex
              gap={3}
              radius="card"
              border={theme === value ? "primary" : true}
              bg={theme === value ? "primarySubtle" : undefined}
              p={2}
              accessible={false}
              onPress={() => setTheme(value)}
            >
              <ThemePicture theme={value} />
              <RadioGroupItem value={value} gap={2}>
                <Text variant="small">{label}</Text>
              </RadioGroupItem>
            </Pressable>
          ))}
        </RadioGroup>
      </Box>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="small" weight="medium">
          {content.size}
        </Text>
        <ToggleGroup size="sm" value={size} onValueChange={(value) => value && setSize(value as Size)}>
          {Object.entries(content.sizes).map(([value, label]) => (
            <ToggleGroupItem key={value} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Box>
      <Box row align="center" justify="between" gap={4}>
        <Box shrink>
          <Label>{content.density}</Label>
          <Text variant="caption" color="fgMuted">
            {content.densityText}
          </Text>
        </Box>
        <Switch aria-label={content.density} checked={compact} onCheckedChange={setCompact} />
      </Box>
      <Box radius="card" border aria-label={content.preview} style={{ overflow: "hidden" }}>
        <Box borderBottom bg="surface" px={4} py={2}>
          <Text variant="caption" color="fgMuted">
            {content.preview}
          </Text>
        </Box>
        <Box divide>
          {content.rows.map((row) => (
            <Box key={row.title} row justify="between" gap={3} px={4} py={compact ? 1.5 : 3}>
              <Text variant={SIZE[size]} weight="medium">
                {row.title}
              </Text>
              <Text variant={SIZE[size]} color="fgMuted">
                {row.text}
              </Text>
            </Box>
          ))}
        </Box>
      </Box>
    </Card>
  );
}

/** A small window in Light, Dark, or half of each. `inverse` is dark in Light and light in Dark, so the pictures stay the same in both. */
function ThemePicture({ theme }: { theme: string }) {
  const { dark } = useLiteTheme();
  return (
    <Box row h={64} radius="md" border aria-hidden style={{ overflow: "hidden" }}>
      {(theme === "system" ? ["light", "dark"] : [theme]).map((mode) => (
        <Box key={mode} flex gap={1.5} p={2} bg={(mode === "light") !== dark ? "bg" : "inverse"}>
          <Box h={6} w="66.67%" radius="full" bg={(mode === "light") !== dark ? "fg" : "bg"} />
          <Box h={6} radius="full" bg={(mode === "light") !== dark ? "fg" : "bg"} style={{ opacity: 0.25 }} />
          <Box h={12} w={24} radius="sm" bg="primary" style={{ marginTop: "auto" }} />
        </Box>
      ))}
    </Box>
  );
}
