<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { CurrencyInput } from "@/components/ui/currency-input";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { NumberInput } from "@/components/ui/number-input";
  import { PeoplePicker } from "@/components/ui/people-picker";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Switch } from "@/components/ui/switch";
  import { Textarea } from "@/components/ui/textarea";

  /** Example content: replace it with your own. */
  const content = {
    title: "New agent",
    lead: "Say what it is for, what it may do and when it has to ask.",
    job: {
      title: "Job",
      name: "Name",
      nameValue: "Inbox helper",
      task: "What should it do?",
      taskValue: "Read new mail every morning. Sort it by customer, and draft an answer to simple questions.",
      model: "Model",
      models: { fast: "Fast, for simple work", deep: "Deep, thinks longer" },
    },
    tools: {
      title: "Tools",
      lead: "It can only use what you turn on.",
      items: [
        { id: "mail", name: "Mail", text: "Read messages and write drafts", on: true },
        { id: "calendar", name: "Calendar", text: "See when you are free", on: true },
        { id: "send", name: "Send mail", text: "Answer without asking you", on: false },
      ],
    },
    limits: {
      title: "Limits",
      lead: "It stops and asks when it reaches one.",
      steps: "Steps in one run",
      budget: "Budget for a month",
      people: "Who can say yes",
      peoplePlaceholder: "Add a person",
      peopleHint: "They get a message when the agent needs an answer.",
    },
    people: [
      { id: "ana", name: "Ana Putri", detail: "Design" },
      { id: "bima", name: "Bima Surya", detail: "Finance" },
      { id: "dina", name: "Dina Kusuma", detail: "Support" },
    ],
    save: "Create agent",
    test: "Try it first",
    saved: (name: string) => `${name} is ready. It starts tomorrow at 8:00.`,
  };

  /** A new agent in three parts: its job, the tools it may use, and the limits where it stops and asks a person. */

  const { job, tools, limits } = content;
  let message = $state("");
  const section = "grid gap-4 border-b border-line p-4 @sm:grid-cols-[12rem_1fr] @sm:gap-8 @sm:p-6";
</script>

<div class="w-full max-w-200 @container">
  <form
    class="rounded-lg border border-line bg-bg"
    oninput={() => (message = "")}
    onsubmit={(event) => {
      event.preventDefault();
      message = content.saved(String(new FormData(event.currentTarget).get("name")));
    }}
  >
    <header class="border-b border-line p-4 @sm:p-6">
      <h2 class="text-h5 font-semibold">{content.title}</h2>
      <p class="mt-1 text-small text-fg-muted">{content.lead}</p>
    </header>
    <section aria-labelledby="agent-setup-job" class={section}>
      <h3 id="agent-setup-job" class="text-small font-semibold">{job.title}</h3>
      <div class="flex min-w-0 flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <Label for="agent-setup-name">
            {job.name}
          </Label>
          <Input id="agent-setup-name" name="name" required defaultValue={job.nameValue} />
        </div>
        <div class="flex flex-col gap-1.5">
          <Label for="agent-setup-task">
            {job.task}
          </Label>
          <Textarea id="agent-setup-task" name="task" rows={4} required defaultValue={job.taskValue} />
        </div>
        <div class="flex flex-col gap-1.5">
          <Label for="agent-setup-model">
            {job.model}
          </Label>
          <Select name="model" defaultValue="fast">
            <SelectTrigger id="agent-setup-model" class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {#each Object.entries(job.models) as [value, label] (value)}
                <SelectItem {value}>
                  {label}
                </SelectItem>
              {/each}
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
    <section aria-labelledby="agent-setup-tools" class={section}>
      <div>
        <h3 id="agent-setup-tools" class="text-small font-semibold">{tools.title}</h3>
        <p class="mt-1 text-caption text-fg-muted">{tools.lead}</p>
      </div>
      <ul class="min-w-0 divide-y divide-line rounded-lg border border-line">
        {#each tools.items as tool (tool.id)}
          <li class="flex items-center justify-between gap-4 px-4 py-3">
            <div class="min-w-0">
              <Label for={`agent-setup-${tool.id}`}>
                {tool.name}
              </Label>
              <p id={`agent-setup-${tool.id}-text`} class="text-caption text-fg-muted">{tool.text}</p>
            </div>
            <Switch
              id={`agent-setup-${tool.id}`}
              name={tool.id}
              defaultChecked={tool.on}
              aria-describedby={`agent-setup-${tool.id}-text`}
            />
          </li>
        {/each}
      </ul>
    </section>
    <section aria-labelledby="agent-setup-limits" class={section}>
      <div>
        <h3 id="agent-setup-limits" class="text-small font-semibold">{limits.title}</h3>
        <p class="mt-1 text-caption text-fg-muted">{limits.lead}</p>
      </div>
      <div class="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <Label for="agent-setup-steps">
            {limits.steps}
          </Label>
          <NumberInput id="agent-setup-steps" name="steps" defaultValue={20} min={1} max={100} step={5} />
        </div>
        <div class="flex flex-col gap-1.5">
          <Label for="agent-setup-budget">
            {limits.budget}
          </Label>
          <CurrencyInput id="agent-setup-budget" name="budget" currency="USD" locale="en-US" decimals={0} defaultValue={25} min={0} />
        </div>
        <div class="flex flex-col gap-1.5 @min-[30rem]:col-span-2">
          <Label for="agent-setup-people">
            {limits.people}
          </Label>
          <PeoplePicker
            id="agent-setup-people"
            people={content.people}
            defaultValue={["ana"]}
            placeholder={limits.peoplePlaceholder}
            aria-describedby="agent-setup-people-hint"
          />
          <p id="agent-setup-people-hint" class="text-caption text-fg-muted">{limits.peopleHint}</p>
        </div>
      </div>
    </section>
    <footer class="flex flex-wrap items-center justify-end gap-3 p-4 @sm:px-6">
      <p role="status" class="mr-auto text-small text-success empty:hidden">{message || null}</p>
      <Button type="button" variant="secondary">
        {content.test}
      </Button>
      <Button type="submit">
        {content.save}
      </Button>
    </footer>
  </form>
</div>
