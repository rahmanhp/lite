import { CalendarStrokeIcon, FolderStrokeIcon, HomeStrokeIcon, StarStrokeIcon, TrayStrokeIcon } from "@liteds/icons-react-native";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { Pressable } from "@/components/ui/pressable";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  nav: "Main",
  navItems: ["Home", "Projects", "Calendar", "Inbox", "Starred"],
  title: "Projects",
  new: "New",
  back: "Projects",
  projects: [
    { name: "Website redesign", due: "Due 12 Jan", status: "In progress", tone: "secondary" },
    { name: "Mobile app", due: "Due 3 Feb", status: "Planned", tone: "outline" },
    { name: "Brand refresh", due: "Due 20 Feb", status: "Planned", tone: "outline" },
    { name: "Q3 report", due: "Done 2 Dec", status: "Done", tone: "success" },
  ],
  detail: {
    text: "A new site for the spring launch, built on Lite blocks.",
    rows: [
      ["Owner", "Ana Putri"],
      ["Due", "12 Jan"],
      ["Tasks", "8 of 12"],
    ],
    open: "Open project",
    share: "Share",
  },
} as const;
const ICONS = [HomeStrokeIcon, FolderStrokeIcon, CalendarStrokeIcon, TrayStrokeIcon, StarStrokeIcon];

/**
 * A list and its detail that follow the space they get. Compact (below 768px): one column, the list or the detail
 * with a link back. Medium (768px): the sidebar folds into icons and the list sits beside the detail. Expanded
 * (1024px): the full sidebar, the list and the detail.
 */
export function ListDetail({ view = "list" }: { view?: "list" | "detail" }) {
  const [open] = content.projects;
  return (
    <Box w="100%">
      <Box row minH={480} bg="bg">
        <Box gap={1} p={4} flex={view === "list" ? true : undefined}>
          <Box row align="center" justify="between" gap={3} pb={2}>
            <Text variant="h4">{content.title}</Text>
            <Button size="sm">{content.new}</Button>
          </Box>
          <Box gap={1}>
            {content.projects.map((project, i) => (
              <Box key={project.name}>
                <Pressable row align="center" gap={3} radius="md" px={3} py={2.5}>
                  <Box flex>
                    <Text variant="small" weight="medium">
                      {project.name}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {project.due}
                    </Text>
                  </Box>
                  <Badge variant={project.tone} self="center">
                    {project.status}
                  </Badge>
                </Pressable>
              </Box>
            ))}
          </Box>
        </Box>
        <Box flex gap={4} p={6}>
          <Link variant="small" style={{ alignSelf: "flex-start" }}>
            ← {content.back}
          </Link>
          <Box row wrap align="center" gap={3}>
            <Text variant="h3">{open.name}</Text>
            <Badge variant={open.tone} self="center">
              {open.status}
            </Badge>
          </Box>
          <Text variant="small" color="fgMuted" style={{ maxWidth: 680 }}>
            {content.detail.text}
          </Text>
          <Box maxW={680} divide borderTop>
            {content.detail.rows.map(([label, value]) => (
              <Box key={label} row justify="between" gap={4} py={2.5}>
                <Text variant="small" color="fgMuted">
                  {label}
                </Text>
                <Text variant="small">{value}</Text>
              </Box>
            ))}
          </Box>
          <Box row gap={2}>
            <Button size="sm">{content.detail.open}</Button>
            <Button size="sm" variant="secondary">
              {content.detail.share}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function NavItems() {
  return content.navItems.map((label, i) => {
    const Glyph = ICONS[i];
    return (
      <SidebarItem key={label} active={i === 1}>
        <Icon />
        <Text>{label}</Text>
      </SidebarItem>
    );
  });
}
