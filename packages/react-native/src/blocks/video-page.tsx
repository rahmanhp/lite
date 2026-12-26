import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { Pressable } from "@/components/ui/pressable";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { Text } from "@/components/ui/text";
import { VideoPlayer } from "@/components/ui/video-player";

const raka = { id: "raka", name: "Raka Putra" };

/** Example content: replace it with your own. The files are a short sample that comes with Lite. */
const content = {
  src: "/demo/waves.mp4",
  captions: [{ src: "/demo/waves.vtt", language: "en", label: "English" }],
  title: "Slow colors",
  detail: "12,480 views · 18 December 2026",
  author: "Studio Kopi",
  initials: "SK",
  followers: "8,200 followers",
  follow: "Follow",
  following: "Following",
  about: "Three minutes of color to look at while you breathe. Made with paint, water and a lot of patience.",
  reply: "Write a comment",
  next: "Up next",
  list: [
    { title: "Ink in water", detail: "4 min", color: "bg-primary" },
    { title: "The making of", detail: "9 min", color: "bg-warning" },
    { title: "Paper folds", detail: "3 min", color: "bg-success" },
  ],
  comments: [
    {
      id: "1",
      author: { id: "nadia", name: "Nadia Lestari" },
      text: "I watch this before every meeting now.",
      time: "2 days ago",
      reactions: [{ emoji: "❤️", count: 6 }],
    },
    { id: "2", author: { id: "bima", name: "Bima Surya" }, text: "How did you get the blue to stay so clear?", time: "Yesterday" },
  ] as ThreadComment[],
};

/** A video with who made it, reactions and comments under it, and what to watch next beside it. */
export function VideoPage() {
  const [follows, setFollows] = useState(false);
  const [comments, setComments] = useState(content.comments);
  return (
    <Box w="100%" maxW={1120}>
      <Box gap={6}>
        <Box shrink gap={4}>
          <VideoPlayer src={content.src} title={content.title} captions={content.captions} />
          <Box>
            <Text variant="h5">{content.title}</Text>
            <Text variant="small" color="fgMuted">
              {content.detail}
            </Text>
          </Box>
          <Box row wrap align="center" gap={3}>
            <Avatar aria-hidden size={40}>
              <AvatarFallback>{content.initials}</AvatarFallback>
            </Avatar>
            <Box flex>
              <Text truncate variant="small" weight="semibold">
                {content.author}
              </Text>
              <Text variant="caption" color="fgMuted">
                {content.followers}
              </Text>
            </Box>
            <Button size="sm" variant={follows ? "secondary" : "primary"} aria-pressed={follows} onPress={() => setFollows(!follows)}>
              {follows ? content.following : content.follow}
            </Button>
          </Box>
          <Text variant="small">{content.about}</Text>
          <ReactionBar
            defaultValue={[
              { emoji: "👍", count: 840 },
              { emoji: "❤️", count: 312, mine: true },
            ]}
          />
          <CommentThread
            comments={comments}
            me={raka}
            labels={{ placeholder: content.reply }}
            onReply={(text) =>
              setComments([...comments, { id: `comment-${comments.length + 1}`, author: raka, text, time: "Now", mine: true }])
            }
            onReact={(id, reactions) => setComments(comments.map((one) => (one.id === id ? { ...one, reactions } : one)))}
            onEdit={(id, text) => setComments(comments.map((one) => (one.id === id ? { ...one, text, edited: true } : one)))}
            onDelete={(id) => setComments(comments.filter((one) => one.id !== id))}
          />
        </Box>
        <Box>
          <Text variant="body" weight="semibold" role="heading">
            {content.next}
          </Text>
          <Box mt={3} gap={3}>
            {content.list.map((video) => (
              <Box key={video.title}>
                <Pressable row align="center" gap={3} radius="md">
                  <Box w={112} radius="md" aria-hidden style={{ aspectRatio: 16 / 9, opacity: 0.8 }} /* TODO(port): video.color */></Box>
                  <Box shrink>
                    <Text variant="small" weight="medium">
                      {video.title}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {video.detail}
                    </Text>
                  </Box>
                </Pressable>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
