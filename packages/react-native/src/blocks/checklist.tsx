import { CheckCircleStrokeIcon, ChevronRightStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Progress } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Finish setting up",
  progress: (done: number, total: number) => `${done} of ${total} done`,
  done: "Done",
  items: [
    { title: "Create your account", text: "Done", done: true },
    { title: "Duplicate a Figma kit", text: "Done", done: true },
    { title: "Invite your team", text: "Share a link or send emails", done: false },
    { title: "Publish your library", text: "Make components available to every file", done: false },
  ],
} as const;
const done = content.items.filter((item) => item.done).length;

/** What is done and what is next, with progress at the top and the open steps as links. */
export function Checklist() {
  return (
    <Card w="100%" maxW={520} gap={5} p={6}>
      <Box gap={3}>
        <Text variant="h5">{content.title}</Text>
        <Progress maxW={240} value={(done / content.items.length) * 100} aria-label={content.progress(done, content.items.length)} />
        <Text variant="small" color="fgMuted">
          {content.progress(done, content.items.length)}
        </Text>
      </Box>
      <Box gap={2}>
        {content.items.map((item) =>
          item.done ? (
            <Box key={item.title} row align="start" gap={3} px={3} py={2}>
              <Icon as={CheckCircleStrokeIcon} size={18} color="success" />
              <Box shrink>
                <Text variant="small" weight="medium">
                  {item.title}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {content.done}
                </Text>
              </Box>
            </Box>
          ) : (
            <Box key={item.title}>
              <Pressable row align="center" gap={3} radius="md" border px={3} py={2.5}>
                <Icon as={PlusStrokeIcon} size={18} color="fgMuted" />
                <Box flex>
                  <Text variant="small" weight="medium">
                    {item.title}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {item.text}
                  </Text>
                </Box>
                <Icon as={ChevronRightStrokeIcon} size={16} color="fgMuted" />
              </Pressable>
            </Box>
          ),
        )}
      </Box>
    </Card>
  );
}
