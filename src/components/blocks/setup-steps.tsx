"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Step, Stepper } from "@/components/ui/stepper";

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
    <Card className="w-full max-w-140 gap-5 p-6">
      <Stepper aria-label={content.label}>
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
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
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
      <div className="flex justify-between gap-3">
        <Button variant="secondary">{content.back}</Button>
        <Button>{content.next}</Button>
      </div>
    </Card>
  );
}
