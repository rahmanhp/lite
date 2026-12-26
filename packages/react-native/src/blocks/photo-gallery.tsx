import { useState } from "react";
import { Image } from "react-native";
import { Box } from "@/components/ui/box";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Lightbox } from "@/components/ui/lightbox";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

/** Stand-ins for real photos, drawn as SVG so the example needs no files. */
const picture = (sky: string, sun: string, hills: [string, string], y = 150) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><path fill="${sky}" d="M0 0h400v400H0z"/><circle cx="270" cy="${y}" r="44" fill="${sun}"/><path fill="${hills[0]}" d="M0 270Q100 190 210 260T400 230V400H0Z"/><path fill="${hills[1]}" d="M0 330Q120 270 230 320T400 300V400H0Z"/></svg>`,
  )}`;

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
      src: picture("#dfeaff", "#fff5ec", ["#6c9aff", "#0833af"], 190),
    },
    { tag: "day", alt: "Green hills at noon", caption: "Tuesday, 12:10", src: picture("#ecf9ff", "#fee4cf", ["#7bd38f", "#006c2f"], 90) },
    { tag: "evening", alt: "A red evening", caption: "Wednesday, 17:55", src: picture("#fbcba3", "#fff4f2", ["#ff9e93", "#660005"], 200) },
    {
      tag: "evening",
      alt: "The moon above the valley",
      caption: "Thursday, 21:30",
      src: picture("#02165a", "#dfeaff", ["#0d41da", "#052482"], 100),
    },
    { tag: "day", alt: "A clear afternoon", caption: "Saturday, 14:45", src: picture("#65cbf1", "#ffffff", ["#3bba63", "#006c2f"], 110) },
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
      <Box mt={4} cols={2} gap={2}>
        {photos.map((photo, i) => (
          <Box key={photo.alt} /* TODO(port): col-span-2 */ /* TODO(port): row-span-2 */>
            <Pressable
              w="100%"
              radius="card"
              aria-label={content.open(photo.alt)}
              onPress={() => setOpen(i)}
              style={{ aspectRatio: 1, overflow: "hidden" }}
            >
              <Image source={{ uri: photo.src }} alt="" style={{ width: "100%" }} />
            </Pressable>
          </Box>
        ))}
      </Box>
      <Lightbox images={photos} index={open} onIndexChange={setOpen} />
    </Box>
  );
}
