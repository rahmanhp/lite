import { PlayStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. The file is a short sample that comes with Lite. */
const content = {
  show: "Small talks",
  about: "People who make things, ten minutes at a time. New on Mondays.",
  follow: "Follow",
  following: "Following",
  src: "https://litedesignsystem.vercel.app/demo/morning.mp3",
  tabs: "About this episode",
  notes: "Notes",
  words: "Transcript",
  more: "More episodes",
  play: "Play",
  episodes: [
    {
      id: "14",
      title: "A slow morning",
      detail: "Episode 14 · 21 December",
      length: "10 min",
      notes: [
        "Why Dina starts every day without a screen, and what she draws instead.",
        "Her three tools: a pencil, a kitchen timer and a window.",
      ],
      words: [
        ["Host", "What do you do first in the morning?"],
        ["Dina", "I make tea, and I look outside until it is cold enough to drink."],
      ],
    },
    {
      id: "13",
      title: "Wood remembers",
      detail: "Episode 13 · 14 December",
      length: "12 min",
      notes: ["Bima on shelves, mistakes and measuring twice."],
      words: [
        ["Host", "How did you begin?"],
        ["Bima", "With a chair that fell apart."],
      ],
    },
    {
      id: "12",
      title: "One color a week",
      detail: "Episode 12 · 7 December",
      length: "9 min",
      notes: ["Nadia painted with one color at a time for a year."],
      words: [
        ["Host", "Which one was the hardest?"],
        ["Nadia", "Yellow. It is never quiet."],
      ],
    },
  ],
};

/** One episode to listen to, with its notes and its words, and the next ones below. */
export function AudioPage() {
  const [open, setOpen] = useState(content.episodes[0].id);
  const [follows, setFollows] = useState(false);
  const episode = content.episodes.find((one) => one.id === open) ?? content.episodes[0];
  return (
    <Box w="100%" maxW={720} gap={6}>
      <Box row wrap align="center" gap={4}>
        <Box row size={80} align="end" radius="card" bg="primary" p={2.5} aria-hidden>
          <Text variant="h5" weight="semibold" color="primaryFg">
            {content.show[0]}
          </Text>
        </Box>
        <Box flex minW={180}>
          <Text variant="h4">{content.show}</Text>
          <Text variant="small" color="fgMuted">
            {content.about}
          </Text>
        </Box>
        <Button variant={follows ? "secondary" : "primary"} aria-pressed={follows} onPress={() => setFollows(!follows)}>
          {follows ? content.following : content.follow}
        </Button>
      </Box>
      <AudioPlayer key={episode.id} src={content.src} title={episode.title} artist={episode.detail} />
      <Tabs defaultValue="notes">
        <TabsList aria-label={content.tabs}>
          <TabsTrigger value="notes">{content.notes}</TabsTrigger>
          <TabsTrigger value="words">{content.words}</TabsTrigger>
        </TabsList>
        <TabsContent gap={2} value="notes">
          {episode.notes.map((note) => (
            <Text key={note} variant="small">
              {note}
            </Text>
          ))}
        </TabsContent>
        <TabsContent value="words">
          <Box gap={3}>
            {episode.words.map(([name, text]) => (
              <Box key={text} row gap={3}>
                <Text variant="small" weight="semibold" style={{ flexShrink: 0, width: 56 }}>
                  {name}
                </Text>
                <Text variant="small">{text}</Text>
              </Box>
            ))}
          </Box>
        </TabsContent>
      </Tabs>
      <Box>
        <Text variant="body" weight="semibold" role="heading">
          {content.more}
        </Text>
        <Box mt={2} divide radius="card" border bg="bg">
          {content.episodes
            .filter((one) => one.id !== episode.id)
            .map((one) => (
              <Box key={one.id}>
                <Pressable row w="100%" align="center" gap={3} px={4} py={3} onPress={() => setOpen(one.id)}>
                  <Icon as={PlayStrokeIcon} size={20} color="fgMuted" />
                  <Box flex>
                    <Text align="left" truncate variant="small" weight="medium">
                      {one.title}
                    </Text>
                    <Text align="left" variant="caption" color="fgMuted">
                      {one.detail}
                    </Text>
                  </Box>
                  <Text align="left" variant="caption" color="fgMuted" style={{ flexShrink: 0 }}>
                    {one.length}
                  </Text>
                </Pressable>
              </Box>
            ))}
        </Box>
      </Box>
    </Box>
  );
}
