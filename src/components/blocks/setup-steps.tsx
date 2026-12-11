"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Step, Stepper } from "@/components/ui/stepper";
import { blocks } from "@/content/blocks";

const t = blocks.steps;
const CURRENT = 1;

/** A stepper above one form: one decision per step, with Back and Continue. */
export function SetupSteps() {
  return (
    <Card className="w-full max-w-140 gap-5 p-6">
      <Stepper aria-label={t.label}>
        {t.steps.map((step, i) => (
          <Step
            key={step}
            index={i + 1}
            status={i < CURRENT ? "done" : i === CURRENT ? "current" : "upcoming"}
            statusLabel={i < CURRENT ? t.done : i === CURRENT ? t.current : undefined}
          >
            {step}
          </Step>
        ))}
      </Stepper>
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{t.title}</h2>
        <p className="text-small text-fg-muted">{t.lead}</p>
      </div>
      <Field>
        <FieldLabel>{t.name}</FieldLabel>
        <FieldControl>
          <Input defaultValue={t.nameValue} />
        </FieldControl>
      </Field>
      <Field>
        <FieldLabel>{t.size}</FieldLabel>
        <Select defaultValue="small">
          <FieldControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FieldControl>
          <SelectContent>
            {Object.entries(t.sizes).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="flex justify-between gap-3">
        <Button variant="secondary">{t.back}</Button>
        <Button>{t.next}</Button>
      </div>
    </Card>
  );
}
