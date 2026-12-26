import { ScrollView } from "react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Pressable } from "@/components/ui/pressable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  nav: "Settings",
  sections: ["Profile", "Notifications", "Appearance", "Security", "Billing"],
  title: "Notifications",
  lead: "Choose what Lite tells you about.",
  toggles: [
    { label: "Product updates", text: "New components, kits and releases.", on: true },
    { label: "Comments", text: "When someone replies to you.", on: true },
    { label: "Weekly digest", text: "A summary every Monday.", on: false },
  ],
  language: "Email language",
  languageText: "Used for every message we send.",
  languages: { en: "English", id: "Bahasa Indonesia" },
  cancel: "Cancel",
  save: "Save changes",
} as const;

/** Settings with side navigation and grouped rows; the navigation moves above the form on narrow screens. */
export function AccountSettings() {
  return (
    <Card w="100%" maxW={960} gap={0} p={0} style={{ overflow: "hidden" }}>
      <Box borderBottom bg="surface">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          aria-label={content.nav}
          contentContainerStyle={{ padding: 12, gap: 4 }}
        >
          {content.sections.map((section) => (
            <Pressable key={section} radius="md" px={3} py={2.5} bg={section === content.title ? "muted" : undefined}>
              <Text
                variant="small"
                weight={section === content.title ? "medium" : undefined}
                color={section === content.title ? "fg" : "fgMuted"}
              >
                {section}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </Box>
      <Box p={4}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
        <Box mt={4} divide>
          {content.toggles.map((toggle, i) => (
            <Box key={toggle.label} row align="center" justify="between" gap={4} py={3}>
              <Box shrink>
                <Label>{toggle.label}</Label>
                <Text variant="caption" color="fgMuted">
                  {toggle.text}
                </Text>
              </Box>
              <Switch aria-label={toggle.label} defaultChecked={toggle.on} />
            </Box>
          ))}
          <Box row wrap align="center" justify="between" gap={4} py={3}>
            <Box shrink>
              <Label>{content.language}</Label>
              <Text variant="caption" color="fgMuted">
                {content.languageText}
              </Text>
            </Box>
            <Select defaultValue="en">
              <SelectTrigger aria-label={content.language} w={192}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(content.languages).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Box>
        </Box>
        <Box row mt={4} wrap justify="end" gap={3}>
          <Button variant="ghost">{content.cancel}</Button>
          <Button>{content.save}</Button>
        </Box>
      </Box>
    </Card>
  );
}
