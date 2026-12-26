import { CalendarStrokeIcon, CheckStrokeIcon, LinkStrokeIcon, LocationStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Link } from "@/components/ui/link";
import { Pressable } from "@/components/ui/pressable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  initials: "AP",
  name: "Ana Putri",
  role: "Product designer at Lite Design",
  about: "I design the parts of an app you never notice, and write about how they came to be.",
  place: "Jakarta",
  site: "anaputri.example",
  joined: "Joined March 2025",
  follow: "Follow",
  following: "Following",
  message: "Message",
  numbers: { projects: "Projects", followers: "Followers", following: "Following" },
  projects: 24,
  followers: 1280,
  follows: 96,
  sections: "Profile sections",
  tabs: { work: "Work", about: "About" },
  work: [
    { title: "Website redesign", text: "A calmer home page with one clear action." },
    { title: "Glyph set", text: "Forty icons drawn on one grid." },
  ],
  skillsTitle: "Good at",
  skills: ["Interface design", "Writing", "Accessibility", "Prototyping"],
} as const;
const number = new Intl.NumberFormat("en-US");

/** A public profile: who someone is, how to follow or reach them, and their work. */
export function UserProfile() {
  const [following, setFollowing] = useState(false);
  const facts = [
    [content.numbers.projects, content.projects],
    [content.numbers.followers, content.followers + (following ? 1 : 0)],
    [content.numbers.following, content.follows],
  ] as const;
  return (
    <Card w="100%" maxW={640} gap={5} p={4}>
      <Box row wrap align="start" justify="between" gap={4}>
        <Box row shrink align="center" gap={4}>
          <Avatar size={56} aria-hidden>
            <AvatarFallback>{content.initials}</AvatarFallback>
          </Avatar>
          <Box shrink>
            <Text variant="h4">{content.name}</Text>
            <Text variant="small" color="fgMuted">
              {content.role}
            </Text>
          </Box>
        </Box>
        <Box row gap={2} shrink>
          <Button size="sm" variant="secondary">
            {content.message}
          </Button>
          <Button size="sm" variant={following ? "secondary" : "primary"} aria-pressed={following} onPress={() => setFollowing(!following)}>
            {following && <CheckStrokeIcon />}
            {following ? content.following : content.follow}
          </Button>
        </Box>
      </Box>
      <Text variant="small">{content.about}</Text>
      <Box row wrap gapX={4} gapY={2}>
        <Box row align="center" gap={1.5} shrink>
          <Icon as={LocationStrokeIcon} size={16} color="fgMuted" />
          <Text variant="caption" color="fgMuted">
            {content.place}
          </Text>
        </Box>
        <Box row align="center" gap={1.5} shrink>
          <Icon as={LinkStrokeIcon} size={16} color="fgMuted" />
          <Link variant="caption">{content.site}</Link>
        </Box>
        <Box row align="center" gap={1.5} shrink>
          <Icon as={CalendarStrokeIcon} size={16} color="fgMuted" />
          <Text variant="caption" color="fgMuted">
            {content.joined}
          </Text>
        </Box>
      </Box>
      <Box cols={3} radius="card" border py={3} /* TODO(port): divide-x */>
        {facts.map(([label, value]) => (
          <Box key={label} row px={2} /* TODO(port): flex-col-reverse */>
            <Text align="center" variant="caption" color="fgMuted">
              {label}
            </Text>
            <Text align="center" variant="h5" weight="semibold" tabular>
              {number.format(value)}
            </Text>
          </Box>
        ))}
      </Box>
      <Tabs defaultValue="work">
        <TabsList aria-label={content.sections}>
          <TabsTrigger value="work">{content.tabs.work}</TabsTrigger>
          <TabsTrigger value="about">{content.tabs.about}</TabsTrigger>
        </TabsList>
        <TabsContent value="work">
          <Box divide>
            {content.work.map((item) => (
              <Box key={item.title}>
                <Pressable radius="md" py={3}>
                  <Text variant="small" weight="medium">
                    {item.title}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {item.text}
                  </Text>
                </Pressable>
              </Box>
            ))}
          </Box>
        </TabsContent>
        <TabsContent value="about">
          <Text variant="small" weight="semibold" role="heading">
            {content.skillsTitle}
          </Text>
          <Box row mt={2} wrap gap={2}>
            {content.skills.map((skill) => (
              <Box key={skill} shrink>
                <Badge variant="outline">{skill}</Badge>
              </Box>
            ))}
          </Box>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
