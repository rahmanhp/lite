import { BookmarkStrokeIcon, ShareStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef } from "react";
import type { ScrollView } from "react-native";
import Animated from "react-native-reanimated";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { IconButton } from "@/components/ui/icon-button";
import { ScrollProgress, ScrollToTop, useScrollProgress } from "@/components/ui/scroll-progress";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useColors } from "@/lib/theme";

/** Example content: replace it with your own. */
const content = {
  topic: "Design",
  title: "Color is the last thing we choose",
  lead: "Why our screens start in gray, and what happens when the first color comes in.",
  author: "Nadia Lestari",
  initials: "NL",
  meta: "18 December 2026 · 4 min read",
  size: "Text size",
  sizes: { small: "Small", normal: "Normal", large: "Large" },
  save: "Save for later",
  share: "Share",
  sections: [
    {
      title: "Start with the order",
      text: [
        "Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts louder than it should.",
        "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week.",
      ],
    },
    {
      title: "Then add one color",
      text: [
        "The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.",
        "We count them. More than one filled button on a screen means that we have not decided yet.",
      ],
    },
    { quote: "A color that means everything means nothing." },
    {
      title: "Check it without color",
      text: [
        "Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.",
        "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who print the page.",
      ],
    },
    {
      title: "What changed for us",
      text: [
        "Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead of an hour.",
        "Dark mode came almost for free, because the order never depended on a color.",
      ],
    },
  ],
};
const TEXT = { small: "small", normal: "body", large: "bodyLg" } as const;
const LETTER = { small: "caption", normal: "small", large: "bodyLg" } as const;

/** An article to read in peace: a line that shows how far you are, three text sizes and a way back up. */
export function ArticleReader() {
  // The example scrolls in its own box. On a page of its own, give the ScrollView `flex: 1` instead of a height.
  const area = useRef<ComponentRef<typeof ScrollView>>(null);
  const { progress, scrollProps } = useScrollProgress();
  const [size, setSize] = useState<keyof typeof TEXT>("normal");
  const colors = useColors();
  const [saved, setSaved] = useState(false);
  return (
    <Box w="100%" radius="card" border bg="bg" style={{ overflow: "hidden" }}>
      <ScrollProgress progress={progress} />
      <Animated.ScrollView ref={area} style={{ height: 560 }} {...scrollProps}>
        <Box self="center" maxW={640} gap={6} px={5} py={8}>
          <Box gap={3}>
            <Text variant="small" weight="medium" color="link">
              {content.topic}
            </Text>
            <Text variant="h3">{content.title}</Text>
            <Text variant="body" color="fgMuted">
              {content.lead}
            </Text>
            <Box row wrap align="center" gap={3} borderTop borderBottom py={3}>
              <Avatar aria-hidden size={40}>
                <AvatarFallback>{content.initials}</AvatarFallback>
              </Avatar>
              <Box flex minW={180}>
                <Text variant="small" weight="medium">
                  {content.author}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {content.meta}
                </Text>
              </Box>
              <ToggleGroup
                size="sm"
                aria-label={content.size}
                value={size}
                onValueChange={(value) => value && setSize(value as keyof typeof TEXT)}
              >
                {Object.entries(content.sizes).map(([id, label]) => (
                  <ToggleGroupItem key={id} value={id} aria-label={label}>
                    <Text variant={LETTER[id as keyof typeof TEXT]}>A</Text>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <Box row shrink>
                <IconButton size="sm" aria-label={content.save} aria-pressed={saved} onPress={() => setSaved(!saved)}>
                  <BookmarkStrokeIcon />
                </IconButton>
                <IconButton size="sm" aria-label={content.share}>
                  <ShareStrokeIcon />
                </IconButton>
              </Box>
            </Box>
          </Box>
          {content.sections.map((section) =>
            section.quote ? (
              <Box key={section.quote} pl={4} style={{ borderStartWidth: 2, borderColor: colors.primary }}>
                <Text variant="h5" weight="medium">
                  {section.quote}
                </Text>
              </Box>
            ) : (
              <Box key={section.title} gap={3}>
                <Text variant="h5">{section.title}</Text>
                {section.text?.map((text) => (
                  <Text key={text} variant={TEXT[size]}>
                    {text}
                  </Text>
                ))}
              </Box>
            ),
          )}
        </Box>
      </Animated.ScrollView>
      <ScrollToTop
        progress={progress}
        onPress={() => area.current?.scrollTo({ y: 0 })}
        style={{ position: "absolute", right: 16, bottom: 16 }}
      />
    </Box>
  );
}
