<script lang="ts">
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
</script>

<Card class="w-full max-w-140 gap-5 p-6">
  <Stepper aria-label={content.label}>
    {#each content.steps as step, i (step)}
      <Step
        index={i + 1}
        status={i < CURRENT ? "done" : i === CURRENT ? "current" : "upcoming"}
        statusLabel={i < CURRENT ? content.done : i === CURRENT ? content.current : undefined}
      >
        {step}
      </Step>
    {/each}
  </Stepper>
  <div class="flex flex-col gap-1">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <Field>
    <FieldLabel>
      {content.name}
    </FieldLabel>
    <FieldControl>
      {#snippet child({ props })}
        <Input {...props} defaultValue={content.nameValue} />
      {/snippet}
    </FieldControl>
  </Field>
  <Field>
    <FieldLabel>
      {content.size}
    </FieldLabel>
    <Select defaultValue="small">
      <FieldControl>
        {#snippet child({ props })}
          <SelectTrigger {...props}>
            <SelectValue />
          </SelectTrigger>
        {/snippet}
      </FieldControl>
      <SelectContent>
        {#each Object.entries(content.sizes) as [value, label] (value)}
          <SelectItem {value}>
            {label}
          </SelectItem>
        {/each}
      </SelectContent>
    </Select>
  </Field>
  <div class="flex justify-between gap-3">
    <Button variant="secondary">
      {content.back}
    </Button>
    <Button>
      {content.next}
    </Button>
  </div>
</Card>
