import { CheckCircleStrokeIcon, FileStrokeIcon, FolderStrokeIcon, PaperclipStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { PresenceBar } from "@/components/ui/presence-bar";
import { Pressable } from "@/components/ui/pressable";
import { Progress } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

const dina = { id: "dina", name: "Dina Kusuma" };
const bima = { id: "bima", name: "Bima Surya" };
const nadia = { id: "nadia", name: "Nadia Lestari" };

/** Example content: replace it with your own. */
const content = {
  title: "Website refresh",
  about: "A faster site with one clear path to a sign-up. Live on 16 January.",
  state: "On track",
  add: "New task",
  progress: "12 of 18 tasks done",
  done: 67,
  steps: "Milestones",
  milestones: [
    { title: "Design agreed", time: "4 Dec", state: "done" },
    { title: "First version to click", time: "18 Dec", state: "done" },
    { title: "Tests with customers", time: "8 Jan", state: "current", text: "Five people, 30 minutes each." },
    { title: "Go live", time: "16 Jan", state: "upcoming" },
  ] as const,
  activity: "What is new",
  files: "Files",
  allFiles: "All files",
  list: [
    { name: "Design", detail: "14 files", folder: true },
    { name: "Texts, final.txt", detail: "18 KB" },
    { name: "Test plan.pdf", detail: "240 KB" },
  ],
  people: [
    { ...dina, you: true, color: "blue", state: "active" },
    { ...bima, color: "green", state: "active" },
    { ...nadia, color: "amber", state: "idle" },
  ] as const,
};
const ACTIVITY = [
  {
    id: "1",
    person: bima,
    action: "finished Menu for small phones",
    time: "20 min ago",
    icon: <Icon as={CheckCircleStrokeIcon} size={20} />,
    tone: "green",
    unread: true,
  },
  {
    id: "2",
    person: nadia,
    action: "added Test plan.pdf",
    time: "2 hours ago",
    icon: <Icon as={PaperclipStrokeIcon} size={20} />,
    tone: "blue",
  },
  { id: "3", person: dina, action: "moved the launch to 16 January", time: "Yesterday" },
] as const;

/** The first page of a project: how far it is, what comes next, what changed, and the files people ask for. */
export function ProjectHome() {
  return (
    <Box w="100%" maxW={960} gap={4}>
      <PageHeader
        as="h2"
        title={content.title}
        description={content.about}
        status={<Badge variant="success">{content.state}</Badge>}
        actions={
          <>
            <PresenceBar people={[...content.people]} />
            <Button>
              <PlusStrokeIcon />
              {content.add}
            </Button>
          </>
        }
      />
      <Card>
        <Progress label={content.progress} value={content.done} />
      </Card>
      <Box gap={4}>
        <Card>
          <Text variant="small" weight="semibold" role="heading">
            {content.steps}
          </Text>
          <Timeline>
            {content.milestones.map((step) => (
              <TimelineItem key={step.title} title={step.title} time={step.time} state={step.state} tone="blue">
                {"text" in step && step.text}
              </TimelineItem>
            ))}
          </Timeline>
        </Card>
        <Box gap={4}>
          <Card>
            <Text variant="small" weight="semibold" role="heading">
              {content.activity}
            </Text>
            <ActivityFeed items={ACTIVITY.map((item) => ({ ...item }))} />
          </Card>
          <Card gap={2}>
            <Box row align="center" justify="between" gap={3}>
              <Text variant="small" weight="semibold" role="heading">
                {content.files}
              </Text>
              <Button mr={-3} size="sm" variant="ghost">
                {content.allFiles}
              </Button>
            </Box>
            <Box divide>
              {content.list.map((file) => (
                <Box key={file.name}>
                  <Pressable row align="center" gap={3} radius="sm" py={2.5}>
                    {file.folder ? (
                      <Icon as={FolderStrokeIcon} size={20} color="fgMuted" />
                    ) : (
                      <Icon as={FileStrokeIcon} size={20} color="fgMuted" />
                    )}
                    <Text variant="small" truncate weight="medium" style={{ flex: 1 }}>
                      {file.name}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {file.detail}
                    </Text>
                  </Pressable>
                </Box>
              ))}
            </Box>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
