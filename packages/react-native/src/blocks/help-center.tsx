import {
  CreditCardStrokeIcon,
  LifebuoyStrokeIcon,
  MagnifyingStrokeIcon,
  PlugStrokeIcon,
  RocketStrokeIcon,
  ShieldCheckStrokeIcon,
  UsersStrokeIcon,
} from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { Pressable } from "@/components/ui/pressable";
import { SearchInput } from "@/components/ui/search-input";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "How can we help?",
  search: "Search the help center",
  topics: [
    { title: "Getting started", text: "Set up your workspace and first project." },
    { title: "Your team", text: "Invite people and choose what they can do." },
    { title: "Billing", text: "Plans, invoices and payment methods." },
    { title: "Security", text: "Passkeys, sessions and two-step sign-in." },
    { title: "Connections", text: "Link the tools you already use." },
    { title: "Something is wrong", text: "Fix the most common problems." },
  ],
  popular: "Popular articles",
  articles: ["Invite people to your workspace", "Change your plan", "Sign in with a passkey", "Export your data", "Cancel a subscription"],
  results: (count: number, text: string) => (count ? `${count} for “${text}”` : `Nothing for “${text}”. Try another word, or ask us.`),
  contact: "Still stuck?",
  contactText: "A person answers within one working day.",
  ask: "Contact support",
} as const;
const ICONS = [RocketStrokeIcon, UsersStrokeIcon, CreditCardStrokeIcon, ShieldCheckStrokeIcon, PlugStrokeIcon, LifebuoyStrokeIcon];

/** Search first, then topics, popular articles and a way to reach a person. Results follow what people type. */
export function HelpCenter() {
  const [text, setText] = useState("");
  const query = text.trim().toLowerCase();
  const articles = content.articles.filter((article) => article.toLowerCase().includes(query));
  return (
    <Box w="100%" maxW={800} gap={8}>
      <Box align="center" gap={4}>
        <Text align="center" variant="h2">
          {content.title}
        </Text>
        <SearchInput
          style={{ width: "100%", maxWidth: 480 }}
          aria-label={content.search}
          placeholder={content.search}
          value={text}
          onValueChange={(value) => setText(value)}
        />
      </Box>
      {!query && (
        <Box gap={3}>
          {content.topics.map((topic, i) => {
            const Glyph = ICONS[i];
            return (
              <Box key={topic.title}>
                <Pressable h="100%" gap={1} radius="card" border bg="bg" p={4}>
                  <Icon as={Glyph} size={20} color="link" />
                  <Text variant="small" weight="semibold">
                    {topic.title}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {topic.text}
                  </Text>
                </Pressable>
              </Box>
            );
          })}
        </Box>
      )}
      <Box>
        <Text variant={query ? undefined : "body"} weight={query ? undefined : "semibold"} role="heading" /* TODO(port): sr-only */>
          {content.popular}
        </Text>
        {query ? (
          <Text variant="small" color="fgMuted" aria-live="polite">
            {content.results(articles.length, text.trim())}
          </Text>
        ) : null}
        <Box mt={2} divide>
          {articles.map((article) => (
            <Box key={article} py={3}>
              <Link>{article}</Link>
            </Box>
          ))}
        </Box>
      </Box>
      <Box row wrap align="center" justify="between" gap={4} radius="card" bg="muted" p={5}>
        <Box shrink>
          <Text variant="body" weight="semibold" role="heading">
            {content.contact}
          </Text>
          <Text variant="small" color="fgMuted">
            {content.contactText}
          </Text>
        </Box>
        <Button variant="secondary">{content.ask}</Button>
      </Box>
    </Box>
  );
}
