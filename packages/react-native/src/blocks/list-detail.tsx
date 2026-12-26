import { ArrowLeftStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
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

/** A list, and the detail of the row that was tapped with a way back. */
export function ListDetail() {
  const [open, setOpen] = useState<(typeof content.projects)[number] | null>(null);
  if (!open)
    return (
      <Box w="100%" gap={1}>
        <Box row align="center" justify="between" gap={3} pb={2}>
          <Text variant="h4">{content.title}</Text>
          <Button size="sm">{content.new}</Button>
        </Box>
        <Box gap={1} mx={-3}>
          {content.projects.map((project) => (
            <Pressable
              key={project.name}
              row
              align="center"
              gap={3}
              radius="md"
              px={3}
              py={2.5}
              pressedBg="muted"
              onPress={() => setOpen(project)}
            >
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
          ))}
        </Box>
      </Box>
    );
  return (
    <Box w="100%" gap={4}>
      <Button self="start" ml={-3} size="sm" variant="ghost" onPress={() => setOpen(null)}>
        <ArrowLeftStrokeIcon />
        {content.back}
      </Button>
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
  );
}
