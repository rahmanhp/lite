import { useState } from "react";
import { Image } from "react-native";
import { Box } from "@/components/ui/box";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Lightbox } from "@/components/ui/lightbox";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

/** Stand-ins for your own pictures. */
const picture = (name: string) => `https://litedesignsystem.vercel.app/demo/${name}.png`;

/** Example content: replace it with your own. */
const content = {
  title: "A week in the hills",
  lead: "Five photos, December 2026",
  filter: "Filter photos",
  open: (alt: string) => `Open ${alt}`,
  tags: { morning: "Morning", day: "Day", evening: "Evening" },
  photos: [
    {
      tag: "morning",
      alt: "First light over the hills",
      caption: "Monday, 5:40",
      src: picture("hills-morning"),
    },
    { tag: "day", alt: "Green hills at noon", caption: "Tuesday, 12:10", src: picture("hills-noon") },
    { tag: "evening", alt: "A red evening", caption: "Wednesday, 17:55", src: picture("hills-evening") },
    {
      tag: "evening",
      alt: "The moon above the valley",
      caption: "Thursday, 21:30",
      src: picture("hills-night"),
    },
    { tag: "day", alt: "A clear afternoon", caption: "Saturday, 14:45", src: picture("hills-afternoon") },
  ],
};
type Tag = keyof typeof content.tags;

/** Photos in a grid with a large first one. Pressing a photo opens it in full, with arrows to the next. */
export function PhotoGallery() {
  const [tag, setTag] = useState<Tag | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const photos = content.photos.filter((photo) => !tag || photo.tag === tag);
  return (
    <Box w="100%">
      <Text variant="h4">{content.title}</Text>
      <Text variant="small" color="fgMuted">
        {content.lead}
      </Text>
      <FilterChips mt={4} aria-label={content.filter} onClear={tag ? () => setTag(null) : undefined}>
        {(Object.keys(content.tags) as Tag[]).map((id) => (
          <FilterChip key={id} pressed={tag === id} onPressedChange={(on) => setTag(on ? id : null)}>
            {content.tags[id]}
          </FilterChip>
        ))}
      </FilterChips>
      <Box row wrap mt={4} mx={-1}>
        {photos.map((photo, i) => (
          <Box key={photo.alt} p={1} style={{ width: i === 0 ? "100%" : "50%" }}>
            <Pressable radius="card" aria-label={content.open(photo.alt)} onPress={() => setOpen(i)} style={{ overflow: "hidden" }}>
              <Image source={{ uri: photo.src }} alt="" style={{ width: "100%", aspectRatio: i === 0 ? 4 / 3 : 1 }} />
            </Pressable>
          </Box>
        ))}
      </Box>
      <Lightbox images={photos} index={open} onIndexChange={setOpen} />
    </Box>
  );
}
