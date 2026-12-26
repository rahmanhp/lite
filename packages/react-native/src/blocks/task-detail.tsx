import { CheckCircleStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { DatePicker } from "@/components/ui/date-picker";
import { InlineEdit } from "@/components/ui/inline-edit";
import { PeoplePicker } from "@/components/ui/people-picker";
import { Pressable } from "@/components/ui/pressable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { Text } from "@/components/ui/text";

const dina = { id: "dina", name: "Dina Kusuma", detail: "Design" };
const bima = { id: "bima", name: "Bima Surya", detail: "Engineering" };
const nadia = { id: "nadia", name: "Nadia Lestari", detail: "Marketing" };

/** Example content: replace it with your own. */
const content = {
  where: "Website refresh",
  name: "Task name",
  title: "Menu for small phones",
  text: "The last item is cut off below 360 pixels. Let the menu scroll, and keep the sign-up button in view.",
  done: "Mark as done",
  open: "Open again",
  steps: "Steps",
  count: (done: number, total: number) => `${done} of ${total}`,
  list: [
    { id: "scroll", label: "Let the menu scroll", done: true },
    { id: "button", label: "Keep the button at the bottom", done: true },
    { id: "test", label: "Try it on three real phones", done: false },
  ],
  reply: "Write a reply",
  people: "People",
  state: "State",
  states: { todo: "To do", doing: "In progress", review: "Review", done: "Done" },
  due: "Due",
  noDate: "No date",
  tags: "Labels",
  comments: [
    {
      id: "1",
      author: nadia,
      text: "On my phone the button sits on top of the last item.",
      time: "Yesterday",
      reactions: [{ emoji: "👀", count: 1 }],
    },
    { id: "2", author: bima, text: "Found it, the height was fixed. I will push a fix today.", time: "10:12", mine: true },
  ] as ThreadComment[],
};

const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" });

/** One task in full: a name to edit in place, steps, the talk about it, and the facts on the side. */
export function TaskDetail() {
  const [state, setState] = useState("doing");
  const [steps, setSteps] = useState(content.list);
  const [comments, setComments] = useState(content.comments);
  const [due, setDue] = useState<Date | undefined>(new Date(2027, 0, 6));
  const done = state === "done";
  return (
    <Box w="100%" maxW={960}>
      <Box radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box shrink gap={6} p={5}>
          <Box gap={2}>
            <Text variant="caption" color="fgMuted">
              {content.where}
            </Text>
            <Box>
              <InlineEdit label={content.name} defaultValue={content.title} />
            </Box>
            <Text variant="small">{content.text}</Text>
            <Button
              mt={2}
              self="start"
              size="sm"
              variant={done ? "secondary" : "primary"}
              onPress={() => setState(done ? "doing" : "done")}
            >
              <CheckCircleStrokeIcon />
              {done ? content.open : content.done}
            </Button>
          </Box>
          <Box>
            <Box row align="baseline" justify="between" gap={3}>
              <Text variant="small" weight="semibold" role="heading">
                {content.steps}
              </Text>
              <Text variant="caption" color="fgMuted" tabular>
                {content.count(steps.filter((step) => step.done).length, steps.length)}
              </Text>
            </Box>
            <Box mt={2}>
              {steps.map((step) => (
                <Box key={step.id}>
                  <Pressable row align="center" gap={3} py={1.5}>
                    <Checkbox
                      checked={step.done}
                      onCheckedChange={(on) => setSteps(steps.map((one) => (one.id === step.id ? { ...one, done: on === true } : one)))}
                    />
                    <Text
                      variant="small"
                      color={step.done ? "fgMuted" : undefined}
                      style={step.done ? { textDecorationLine: "line-through" } : undefined}
                    >
                      {step.label}
                    </Text>
                  </Pressable>
                </Box>
              ))}
            </Box>
          </Box>
          <CommentThread
            comments={comments}
            me={bima}
            labels={{ placeholder: content.reply }}
            people={[dina, bima, nadia]}
            onReply={(text) =>
              setComments([...comments, { id: `comment-${comments.length + 1}`, author: bima, text, time: "Now", mine: true }])
            }
            onEdit={(id, text) => setComments(comments.map((one) => (one.id === id ? { ...one, text, edited: true } : one)))}
            onDelete={(id) => setComments(comments.filter((one) => one.id !== id))}
            onReact={(id, reactions) => setComments(comments.map((one) => (one.id === id ? { ...one, reactions } : one)))}
          />
        </Box>
        <Box gap={4} borderTop bg="surface" p={5}>
          <Box gap={1.5}>
            <Text variant="caption" weight="medium" color="fgMuted">
              {content.state}
            </Text>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger aria-label={content.state}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(content.states).map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Box>
          <Box gap={1.5}>
            <Text variant="caption" weight="medium" color="fgMuted">
              {content.people}
            </Text>
            <PeoplePicker aria-label={content.people} people={[dina, bima, nadia]} defaultValue={["bima"]} />
          </Box>
          <Box gap={1.5}>
            <Text variant="caption" weight="medium" color="fgMuted">
              {content.due}
            </Text>
            <DatePicker aria-label={content.due} placeholder={content.noDate} format={day.format} value={due} onValueChange={setDue} />
          </Box>
          <Box gap={1.5}>
            <Text variant="caption" weight="medium" color="fgMuted">
              {content.tags}
            </Text>
            <TagInput aria-label={content.tags} defaultValue={["Code", "Phone"]} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
