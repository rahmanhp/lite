import { Component, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { PeoplePicker } from "@/components/ui/people-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Portal } from "@/lib/overlay";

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

const { job, tools, limits } = content;

const section = "grid gap-4 border-b border-line p-4 @sm:grid-cols-[12rem_1fr] @sm:gap-8 @sm:p-6";

/** A new agent in three parts: its job, the tools it may use, and the limits where it stops and asks a person. */
@Component({
  selector: "app-agent-setup",
  imports: [
    Button,
    CurrencyInput,
    Input,
    Label,
    NumberInput,
    PeoplePicker,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    Textarea,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-200 @container">
      <form class="rounded-lg border border-line bg-bg" (input)="message.set('')" (submit)="onFormSubmit($event)">
        <header class="border-b border-line p-4 @sm:p-6">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
        </header>
        <section aria-labelledby="agent-setup-job" [class]="section">
          <h3 id="agent-setup-job" class="text-small font-semibold">{{ job.title }}</h3>
          <div class="flex min-w-0 flex-col gap-4">
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="agent-setup-name">{{ job.name }}</label>
              <input liteInput id="agent-setup-name" name="name" required [value]="job.nameValue" />
            </div>
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="agent-setup-task">{{ job.task }}</label>
              <textarea liteTextarea id="agent-setup-task" name="task" [rows]="4" required [value]="job.taskValue"></textarea>
            </div>
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="agent-setup-model">{{ job.model }}</label>
              <ng-container liteSelect name="model" value="fast">
                <button liteSelectTrigger id="agent-setup-model" class="w-full">
                  <span liteSelectValue></span>
                </button>
                <div *litePortal liteSelectContent>
                  @for (item of Object.entries(job.models); track item[0]) {
                    @let value = item[0]; @let label = item[1];
                    <div liteSelectItem [value]="value">{{ label }}</div>
                  }
                </div>
              </ng-container>
            </div>
          </div>
        </section>
        <section aria-labelledby="agent-setup-tools" [class]="section">
          <div>
            <h3 id="agent-setup-tools" class="text-small font-semibold">{{ tools.title }}</h3>
            <p class="mt-1 text-caption text-fg-muted">{{ tools.lead }}</p>
          </div>
          <ul class="min-w-0 divide-y divide-line rounded-lg border border-line">
            @for (tool of tools.items; track tool.id) {
              <li class="flex items-center justify-between gap-4 px-4 py-3">
                <div class="min-w-0">
                  <label liteLabel [attr.for]="'agent-setup-' + tool.id">{{ tool.name }}</label>
                  <p [attr.id]="'agent-setup-' + tool.id + '-text'" class="text-caption text-fg-muted">{{ tool.text }}</p>
                </div>
                <button
                  liteSwitch
                  [attr.id]="'agent-setup-' + tool.id"
                  [name]="tool.id"
                  [checked]="tool.on"
                  [aria-describedby]="'agent-setup-' + tool.id + '-text'"
                ></button>
              </li>
            }
          </ul>
        </section>
        <section aria-labelledby="agent-setup-limits" [class]="section">
          <div>
            <h3 id="agent-setup-limits" class="text-small font-semibold">{{ limits.title }}</h3>
            <p class="mt-1 text-caption text-fg-muted">{{ limits.lead }}</p>
          </div>
          <div class="grid min-w-0 gap-4 @min-[30rem]:grid-cols-2">
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="agent-setup-steps">{{ limits.steps }}</label>
              <div liteNumberInput id="agent-setup-steps" name="steps" [value]="20" [min]="1" [max]="100" [step]="5"></div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="agent-setup-budget">{{ limits.budget }}</label>
              <div
                liteCurrencyInput
                id="agent-setup-budget"
                name="budget"
                currency="USD"
                locale="en-US"
                [decimals]="0"
                [value]="25"
                [min]="0"
              ></div>
            </div>
            <div class="flex flex-col gap-1.5 @min-[30rem]:col-span-2">
              <label liteLabel for="agent-setup-people">{{ limits.people }}</label>
              <div
                litePeoplePicker
                id="agent-setup-people"
                [people]="content.people"
                [value]="['ana']"
                [placeholder]="limits.peoplePlaceholder"
                aria-describedby="agent-setup-people-hint"
              ></div>
              <p id="agent-setup-people-hint" class="text-caption text-fg-muted">{{ limits.peopleHint }}</p>
            </div>
          </div>
        </section>
        <footer class="flex flex-wrap items-center justify-end gap-3 p-4 @sm:px-6">
          <p role="status" class="mr-auto text-small text-success empty:hidden">{{ message() || null }}</p>
          <button liteButton type="button" variant="secondary">{{ content.test }}</button>
          <button liteButton type="submit">{{ content.save }}</button>
        </footer>
      </form>
    </div>
  `,
})
export class AgentSetup {
  protected readonly message = signal("");
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.message.set(content.saved(String(new FormData(event.currentTarget as HTMLFormElement).get("name"))));
  }
  protected readonly content = content;
  protected readonly section = section;
  protected readonly job = job;
  protected readonly Object = Object;
  protected readonly tools = tools;
  protected readonly limits = limits;
}
