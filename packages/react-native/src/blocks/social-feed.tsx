import { BookmarkStrokeIcon, ChatCircleStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Image } from "react-native";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Carousel } from "@/components/ui/carousel";
import { IconButton } from "@/components/ui/icon-button";
import { ReactionBar, type Reaction } from "@/components/ui/reaction-bar";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** Stand-ins for real photos, drawn as SVG so the example needs no files. */
const picture = (sky: string, sun: string, hills: [string, string]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 400 225"><path fill="${sky}" d="M0 0h400v225H0z"/><circle cx="290" cy="80" r="30" fill="${sun}"/><path fill="${hills[0]}" d="M0 160Q100 90 210 150T400 120V225H0Z"/><path fill="${hills[1]}" d="M0 200Q120 140 230 185T400 165V225H0Z"/></svg>`,
  )}`;

type Post = {
  id: string;
  name: string;
  initials: string;
  detail: string;
  text: string;
  photos?: { src: string; alt: string }[];
  reactions: Reaction[];
  comments: number;
};
/** Example content: replace it with your own. */
const content = {
  title: "Home",
  you: { name: "Raka Putra", initials: "RP" },
  field: "Write a post",
  placeholder: "What did you make today?",
  post: "Post",
  now: "Now",
  photos: "Photos",
  save: (name: string) => `Save the post of ${name}`,
  comments: (count: number) => (count === 1 ? "1 comment" : `${count} comments`),
  posts: [
    {
      id: "hike",
      name: "Nadia Lestari",
      initials: "NL",
      detail: "Bandung · 2 hours ago",
      text: "Up at four for this. Worth every step.",
      photos: [
        { src: picture("#fbcba3", "#fff4f2", ["#ff9e93", "#660005"]), alt: "Red hills at sunrise" },
        { src: picture("#dfeaff", "#fff5ec", ["#6c9aff", "#0833af"]), alt: "Blue hills an hour later" },
      ],
      reactions: [
        { emoji: "❤️", count: 24, mine: true },
        { emoji: "🎉", count: 5 },
      ],
      comments: 8,
    },
    {
      id: "shelf",
      name: "Bima Surya",
      initials: "BS",
      detail: "Jakarta · Yesterday",
      text: "My first shelf is on the wall, and it is almost straight. Any tips for the next one?",
      reactions: [{ emoji: "👍", count: 11 }],
      comments: 14,
    },
  ] as Post[],
};

/** Posts from people you follow, with photos to swipe and reactions. A new post lands on top right away. */
export function SocialFeed() {
  const [posts, setPosts] = useState(content.posts);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  return (
    <Box self="center" w="100%" maxW={560} gap={4}>
      <Card gap={3} p={4}>
        <Box row gap={3}>
          <Avatar aria-hidden size={40}>
            <AvatarFallback>{content.you.initials}</AvatarFallback>
          </Avatar>
          <Box flex align="end" gap={2}>
            <Textarea
              aria-label={content.field}
              placeholder={content.placeholder}
              rows={2}
              value={draft}
              onValueChange={(value) => setDraft(value)}
            />
            <Button
              size="sm"
              disabled={!draft.trim()}
              onPress={() => {
                if (!draft.trim()) return;
                setPosts([
                  { id: `post-${posts.length}`, ...content.you, detail: content.now, text: draft.trim(), reactions: [], comments: 0 },
                  ...posts,
                ]);
                setDraft("");
              }}
            >
              {content.post}
            </Button>
          </Box>
        </Box>
      </Card>
      {posts.map((post) => (
        <Box key={post.id} gap={3} radius="card" border bg="bg" p={4}>
          <Box row align="center" gap={3}>
            <Avatar aria-hidden size={40}>
              <AvatarFallback>{post.initials}</AvatarFallback>
            </Avatar>
            <Box flex>
              <Text truncate variant="small" weight="semibold" role="heading">
                {post.name}
              </Text>
              <Text variant="caption" color="fgMuted">
                {post.detail}
              </Text>
            </Box>
            <IconButton
              size="sm"
              aria-label={content.save(post.name)}
              aria-pressed={saved.includes(post.id)}
              onPress={() => setSaved(saved.includes(post.id) ? saved.filter((id) => id !== post.id) : [...saved, post.id])}
            >
              <BookmarkStrokeIcon />
            </IconButton>
          </Box>
          <Text variant="body">{post.text}</Text>
          {post.photos && (
            <Carousel aria-label={content.photos}>
              {post.photos.map((photo) => (
                // eslint-disable-next-line @next/next/no-img-element
                <Image key={photo.alt} source={{ uri: photo.src }} alt={photo.alt} style={{ width: "100%" }} />
              ))}
            </Carousel>
          )}
          <Box row wrap align="center" justify="between" gap={2}>
            <ReactionBar defaultValue={post.reactions} />
            <Button size="sm" variant="ghost">
              <ChatCircleStrokeIcon />
              {content.comments(post.comments)}
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
