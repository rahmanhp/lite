import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Step, Stepper } from "@/components/ui/stepper";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  label: "Setup progress",
  steps: ["Account", "Details", "Review"],
  done: "completed",
  current: "current step",
  title: "Name your workspace",
  lead: "This is how your team will find it.",
  name: "Workspace name",
  nameValue: "Lite Studio",
  size: "Team size",
  sizes: { solo: "Just me", small: "2 to 10 people", medium: "11 to 50 people", large: "More than 50 people" },
  back: "Back",
  next: "Continue",
} as const;
const CURRENT = 1;

/** A stepper above one form: one decision per step, with Back and Continue. */
export function SetupSteps() {
  return (
    <Card w="100%" maxW={560} gap={5} p={6}>
      <Stepper gap={2} aria-label={content.label}>
        {content.steps.map((step, i) => (
          <Step
            key={step}
            index={i + 1}
            status={i < CURRENT ? "done" : i === CURRENT ? "current" : "upcoming"}
            statusLabel={i < CURRENT ? content.done : i === CURRENT ? content.current : undefined}
          >
            {step}
          </Step>
        ))}
      </Stepper>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Field>
        <FieldLabel>{content.name}</FieldLabel>
        <FieldControl>
          <Input defaultValue={content.nameValue} />
        </FieldControl>
      </Field>
      <Field>
        <FieldLabel>{content.size}</FieldLabel>
        <Select defaultValue="small">
          <FieldControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FieldControl>
          <SelectContent>
            {Object.entries(content.sizes).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Box row justify="between" gap={3}>
        <Button variant="secondary">{content.back}</Button>
        <Button>{content.next}</Button>
      </Box>
    </Card>
  );
}
