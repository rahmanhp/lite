import { ChartLineStrokeIcon, PlusStrokeIcon, UsersStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { View } from "react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Coachmark } from "@/components/ui/coachmark";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Projects",
  invite: "Invite",
  create: "New project",
  report: "Weekly report",
  reportText: "Sent every Monday at 9:00",
  open: "Open",
  projects: [
    { name: "Website refresh", text: "12 of 18 tasks done" },
    { name: "Spring campaign", text: "3 of 9 tasks done" },
  ],
  help: "New here? Three stops, less than a minute.",
  start: "Take the tour",
  again: "Take it again",
  done: "That is all. Start with a project of your own.",
  steps: [
    { title: "Start here", description: "A project holds the tasks, files and people of one goal." },
    { title: "Bring your team", description: "People you invite see only the projects you share." },
    {
      title: "Read it on Monday",
      description: "The report sums up the week, so you can skip the status meeting.",
    },
  ],
};

/** A short tour on top of the real screen. It starts when people ask for it, and they can leave at any stop. */
export function ProductTour() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const create = useRef<ComponentRef<typeof View>>(null);
  const invite = useRef<ComponentRef<typeof View>>(null);
  const report = useRef<ComponentRef<typeof View>>(null);
  const targets = [create, invite, report];
  return (
    <Box w="100%" maxW={800} gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <Box row gap={2} shrink>
          <Button ref={invite} size="sm" variant="secondary">
            <UsersStrokeIcon />
            {content.invite}
          </Button>
          <Button ref={create} size="sm">
            <PlusStrokeIcon />
            {content.create}
          </Button>
        </Box>
      </Box>
      <Box gap={4}>
        {content.projects.map((project) => (
          <Card key={project.name} gap={1}>
            <Text variant="body" weight="semibold" role="heading">
              {project.name}
            </Text>
            <Text variant="small" color="fgMuted">
              {project.text}
            </Text>
          </Card>
        ))}
      </Box>
      <Card ref={report} row align="center" gap={3}>
        <Icon as={ChartLineStrokeIcon} size={20} color="fgMuted" />
        <Box flex>
          <Text variant="small" weight="semibold" role="heading">
            {content.report}
          </Text>
          <Text variant="caption" color="fgMuted">
            {content.reportText}
          </Text>
        </Box>
        <Button size="sm" variant="ghost">
          {content.open}
        </Button>
      </Card>
      <Box row wrap align="center" justify="between" gap={3} radius="card" bg="muted" p={4}>
        <Text variant="small" aria-live="polite">
          {done ? content.done : content.help}
        </Text>
        <Button size="sm" variant="secondary" onPress={() => setOpen(true)}>
          {done ? content.again : content.start}
        </Button>
      </Box>
      <Coachmark
        open={open}
        onOpenChange={setOpen}
        onComplete={() => setDone(true)}
        steps={content.steps.map((step, i) => ({ ...step, target: targets[i]! }))}
      />
    </Box>
  );
}
