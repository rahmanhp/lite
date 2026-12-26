import { Component, computed, input, output, signal } from "@angular/core";
import { checkCircleStrokeIcon } from "@liteds/icons-angular";
import { Approval } from "@/components/ui/approval";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Icon } from "@/lib/icon";

type Answer = "once" | "always" | "denied";

/** Example content: replace it with your own. */
const content = {
  title: "Waiting for your yes",
  lead: "Agents stop here before they do something that others will see or that costs money.",
  views: "Requests",
  waiting: "Waiting",
  answered: "Answered",
  empty: "Nothing waits for you",
  emptyText: "Agents go on with their work and ask here when they need you.",
  none: "Your answers will be listed here.",
  results: { once: "Allowed once, just now", always: "Allowed from now on", denied: "Not allowed. The agent was told." },
  requests: [
    {
      id: "email",
      agent: "Inbox helper",
      time: "2 minutes ago",
      title: "Send this email to Bima Surya?",
      details: "It cannot be taken back after sending.",
      preview: "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana",
      always: true,
    },
    {
      id: "pay",
      agent: "Bookkeeper",
      time: "20 minutes ago",
      title: "Pay invoice 1042?",
      details: "Rp4.200.000 to Studio Biru, from the main account.",
      preview: "Matches order 318 from 2 December. Due tomorrow.",
      always: false,
    },
    {
      id: "delete",
      agent: "Customer list",
      time: "Yesterday",
      title: "Merge 12 double contacts?",
      details: "You can undo it for 30 days.",
      preview: "Same email address, different spelling of the name. The newest entry stays.",
      always: true,
    },
  ],
};

type Request = (typeof content.requests)[number];

/** One request: who asks, what would be sent, and the answer. */
@Component({
  selector: "app-approvals-inbox-request",
  imports: [Approval],
  host: { class: "contents" },
  template: `
    @let answer = this.answer();
    <li class="flex flex-col gap-2">
      <p class="flex items-center justify-between gap-3 text-caption text-fg-muted">
        <span class="font-medium text-fg">{{ request().agent }}</span
        >&ngsp;{{ request().time }}
      </p>
      <div class="flex flex-col">
        <blockquote class="rounded-t-lg border border-b-0 border-line bg-muted p-4 text-small text-fg-muted">
          {{ request().preview }}
        </blockquote>
        <div
          liteApproval
          class="rounded-t-none"
          [title]="request().title"
          [details]="request().details"
          [allowAlways]="request().always"
          [status]="!answer ? 'waiting' : answer === 'denied' ? 'denied' : 'approved'"
          [result]="answer &amp;&amp; content.results[answer]"
          (allow)="answered.emit($event)"
          [onDeny]="() => answered.emit('denied')"
        ></div>
      </div>
    </li>
  `,
})
export class ApprovalsInboxRequest {
  readonly request = input.required<Request>();
  readonly answer = input<Answer>();
  readonly answered = output<Answer>();
  protected readonly content = content;
}

/** Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send. */
@Component({
  selector: "app-approvals-inbox",
  imports: [ApprovalsInboxRequest, Badge, Icon, Tabs, TabsContent, TabsList, TabsTrigger],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-160">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
      <div liteTabs value="waiting" class="mt-5">
        <div liteTabsList [aria-label]="content.views">
          <button liteTabsTrigger value="waiting">
            {{ content.waiting }}&ngsp;<span liteBadge class="ml-2">{{ waiting().length }}</span>
          </button>
          <button liteTabsTrigger value="answered">
            {{ content.answered }}&ngsp;<span liteBadge variant="secondary" class="ml-2">{{ answered().length }}</span>
          </button>
        </div>
        <div liteTabsContent value="waiting">
          @if (waiting().length > 0) {
            <ul role="list" class="flex flex-col gap-6">
              @for (request of waiting(); track request.id) {
                <app-approvals-inbox-request
                  [request]="request"
                  [answer]="answers()[request.id]"
                  (answered)="answer(request.id, $event)"
                ></app-approvals-inbox-request>
              }
            </ul>
          } @else {
            <div role="status" class="flex flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-12 text-center">
              <svg [liteIcon]="checkCircleStrokeIcon" class="size-8 text-success"></svg>
              <p class="text-small font-semibold">{{ content.empty }}</p>
              <p class="text-small text-fg-muted">{{ content.emptyText }}</p>
            </div>
          }
        </div>
        <div liteTabsContent value="answered">
          @if (answered().length > 0) {
            <ul role="list" class="flex flex-col gap-6">
              @for (request of answered(); track request.id) {
                <app-approvals-inbox-request
                  [request]="request"
                  [answer]="answers()[request.id]"
                  (answered)="answer(request.id, $event)"
                ></app-approvals-inbox-request>
              }
            </ul>
          } @else {
            <p class="rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{{ content.none }}</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class ApprovalsInbox {
  protected readonly answers = signal<Record<string, Answer>>({});
  protected readonly waiting = computed(() => content.requests.filter((request) => !this.answers()[request.id]));
  protected readonly answered = computed(() => content.requests.filter((request) => this.answers()[request.id]));
  protected readonly answer = (id: string, answer: Answer) => {
    this.answers.set({ ...this.answers(), [id]: answer });
  };
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
}
