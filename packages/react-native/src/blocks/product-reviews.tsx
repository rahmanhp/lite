import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Pressable } from "@/components/ui/pressable";
import { Rating } from "@/components/ui/rating";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

type Review = { id: string; name: string; date: string; stars: number; text: string };

/** Example content: replace it with your own. */
const content = {
  title: "Reviews of the desk lamp",
  average: 4.6,
  total: 212,
  based: (count: number) => `From ${count} buyers`,
  /** Buyers who gave 5, 4, 3, 2 and 1 stars. */
  counts: [152, 41, 12, 4, 3],
  filter: "Show reviews by score",
  stars: (stars: number) => (stars === 1 ? "1 star" : `${stars} stars`),
  only: (stars: string) => `Only ${stars}`,
  all: "Show all",
  write: "Write a review",
  score: "Your score",
  text: "Your review",
  placeholder: "What do you use it for? What would you change?",
  needScore: "Choose a score first.",
  send: "Post review",
  cancel: "Cancel",
  you: "You",
  now: "Just now",
  sort: "Sort by",
  sorts: { new: "Newest", high: "Highest score", low: "Lowest score" },
  none: "No one wrote a review with this score yet.",
  reviews: [
    {
      id: "a",
      name: "Dina K.",
      date: "12 December 2026",
      stars: 5,
      text: "Warm light, and it stays where you put it. I read under it every evening.",
    },
    { id: "b", name: "Eko W.", date: "3 December 2026", stars: 4, text: "Good lamp for a small desk. The cable could be longer." },
    {
      id: "c",
      name: "Nadia R.",
      date: "20 November 2026",
      stars: 2,
      text: "Mine came with a scratch. The shop sent a new one within two days.",
    },
  ] as Review[],
};

/** What buyers think: the average, how the scores are spread (press a row to filter), and a short form to add your own. */
export function ProductReviews() {
  const [reviews, setReviews] = useState(content.reviews);
  const [only, setOnly] = useState<number | null>(null);
  const [sort, setSort] = useState("new");
  const [writing, setWriting] = useState(false);
  const [stars, setStars] = useState(0);
  const [missing, setMissing] = useState(false);
  const [text, setText] = useState("");
  const shown = reviews
    .filter((review) => only === null || review.stars === only)
    .slice()
    .sort((a, b) => (sort === "high" ? b.stars - a.stars : sort === "low" ? a.stars - b.stars : 0));
  const close = () => {
    setWriting(false);
    setStars(0);
    setText("");
    setMissing(false);
  };
  return (
    <Box w="100%" maxW={960}>
      <Text variant="h4">{content.title}</Text>
      <Box mt={5} gap={8}>
        <Box gap={4}>
          <Box row align="center" gap={3}>
            <Text variant="h1" weight="semibold" tabular>
              {content.average}
            </Text>
            <Box shrink>
              <Rating readOnly value={content.average} />
              <Text variant="caption" color="fgMuted">
                {content.based(content.total)}
              </Text>
            </Box>
          </Box>
          <Box role="group" aria-label={content.filter}>
            {content.counts.map((count, i) => {
              const score = 5 - i;
              return (
                <Pressable
                  key={score}
                  row
                  align="center"
                  gap={3}
                  radius="md"
                  px={2}
                  mx={-2}
                  style={{ minHeight: 40 }}
                  bg={only === score ? "muted" : undefined}
                  aria-pressed={only === score}
                  onPress={() => setOnly(only === score ? null : score)}
                >
                  <Text variant="caption" align="left" style={{ flexShrink: 0, width: 44 }}>
                    {content.stars(score)}
                  </Text>
                  <Box h={6} flex radius="full" bg="line" aria-hidden style={{ overflow: "hidden" }}>
                    <Box h="100%" radius="full" bg="primary" style={{ width: `${(count / content.total) * 100}%` }}></Box>
                  </Box>
                  <Text variant="caption" align="right" color="fgMuted" tabular style={{ flexShrink: 0, width: 28 }}>
                    {count}
                  </Text>
                </Pressable>
              );
            })}
          </Box>
          {!writing && (
            <Button variant="secondary" onPress={() => setWriting(true)}>
              {content.write}
            </Button>
          )}
        </Box>
        <Box shrink>
          {writing && (
            <Box mb={6} gap={4} radius="card" border bg="bg" p={4}>
              <Box align="start" gap={1.5}>
                <Text variant="small" weight="medium">
                  {content.score}
                </Text>
                <Rating
                  size="lg"
                  value={stars}
                  onValueChange={(value) => {
                    setStars(value);
                    setMissing(false);
                  }}
                />
                {missing ? (
                  <Text variant="caption" color="danger" role="alert">
                    {content.needScore}
                  </Text>
                ) : null}
              </Box>
              <Field gap={1.5}>
                <FieldLabel>{content.text}</FieldLabel>
                <Textarea rows={3} placeholder={content.placeholder} value={text} onValueChange={setText} />
              </Field>
              <Box row justify="end" gap={2}>
                <Button size="sm" variant="ghost" onPress={close}>
                  {content.cancel}
                </Button>
                <Button
                  size="sm"
                  onPress={() => {
                    if (stars === 0) return setMissing(true);

                    setReviews([
                      { id: `you-${reviews.length}`, name: content.you, date: content.now, stars, text: text.trim() },
                      ...reviews,
                    ]);
                    setOnly(null);
                    setSort("new");
                    close();
                  }}
                >
                  {content.send}
                </Button>
              </Box>
            </Box>
          )}
          <Box row minH={32} wrap align="center" justify="between" gap={2}>
            <Box row align="center" gap={1} shrink aria-live="polite">
              {only !== null && (
                <>
                  <Text variant="small" color="fgMuted">
                    {content.only(content.stars(only))}
                  </Text>
                  <Button size="sm" variant="ghost" onPress={() => setOnly(null)}>
                    {content.all}
                  </Button>
                </>
              )}
            </Box>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger w={144} size="sm" aria-label={content.sort}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(content.sorts).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Box>
          {shown.length > 0 ? (
            <Box divide>
              {shown.map((review) => (
                <Box key={review.id} gap={2} py={5}>
                  <Box row wrap align="center" justify="between" gap={2}>
                    <Rating readOnly size="sm" value={review.stars} />
                    <Text variant="caption" color="fgMuted">
                      {review.date}
                    </Text>
                  </Box>
                  <Text variant="small">{review.text}</Text>
                  <Text variant="caption" weight="medium" color="fgMuted">
                    {review.name}
                  </Text>
                </Box>
              ))}
            </Box>
          ) : (
            <Text align="center" variant="small" color="fgMuted" style={{ paddingVertical: 40 }}>
              {content.none}
            </Text>
          )}
        </Box>
      </Box>
    </Box>
  );
}
