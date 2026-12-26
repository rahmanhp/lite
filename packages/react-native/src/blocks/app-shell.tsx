import { CalendarStrokeIcon, FolderStrokeIcon, HomeStrokeIcon, StarStrokeIcon, TrayStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  nav: "Main",
  places: ["Home", "Projects", "Calendar", "Inbox", "Starred"],
  start: "Projects",
  user: { initials: "AP", name: "Ana Putri" },
  lead: "Everything your team is working on.",
  action: "New project",
  empty: (place: string) => `${place} goes here`,
  projects: [
    { name: "Website redesign", text: "8 of 12 tasks done" },
    { name: "Mobile app", text: "Starts 3 February" },
    { name: "Brand refresh", text: "Starts 20 February" },
  ],
};
const ICONS = [HomeStrokeIcon, FolderStrokeIcon, CalendarStrokeIcon, TrayStrokeIcon, StarStrokeIcon];

/** The frame of an app: a header, the page, and the main places in a bar at the bottom. With a router, its tabs draw the bar. */
export function AppShell() {
  const [open, setOpen] = useState(content.start);
  return (
    <Box w="100%" minH={600} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
      <Box row h={56} align="center" justify="between" gap={3} borderBottom px={4}>
        <Text variant="h5">{open}</Text>
        <Avatar role="img" aria-label={content.user.name}>
          <AvatarFallback>{content.user.initials}</AvatarFallback>
        </Avatar>
      </Box>
      <Box flex gap={5} p={4}>
        {open === content.start ? (
          <>
            <Text variant="small" color="fgMuted">
              {content.lead}
            </Text>
            <Box divide radius="card" border>
              {content.projects.map((project) => (
                <Pressable key={project.name} px={4} py={3}>
                  <Text variant="small" weight="medium">
                    {project.name}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {project.text}
                  </Text>
                </Pressable>
              ))}
            </Box>
            <Button>{content.action}</Button>
          </>
        ) : (
          <EmptyState>
            <EmptyStateTitle>{content.empty(open)}</EmptyStateTitle>
          </EmptyState>
        )}
      </Box>
      <BottomTabBar aria-label={content.nav}>
        {content.places.map((place, i) => {
          const Glyph = ICONS[i]!;
          return <BottomTabBarItem key={place} label={place} icon={<Glyph />} active={place === open} onPress={() => setOpen(place)} />;
        })}
      </BottomTabBar>
    </Box>
  );
}
