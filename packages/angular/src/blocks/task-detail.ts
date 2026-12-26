import { Component, computed, signal } from "@angular/core";
import { checkCircleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { DatePicker } from "@/components/ui/date-picker";
import { InlineEdit } from "@/components/ui/inline-edit";
import { PeoplePicker } from "@/components/ui/people-picker";
import { type Reaction } from "@/components/ui/reaction-bar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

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
@Component({
  selector: "app-task-detail",
  imports: [
    Button,
    Checkbox,
    CommentThread,
    DatePicker,
    Icon,
    InlineEdit,
    PeoplePicker,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    TagInput,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-240 @container">
      <div class="grid overflow-hidden rounded-lg border border-line bg-bg @min-[34rem]:grid-cols-[1fr_13rem]">
        <div class="flex min-w-0 flex-col gap-6 p-5">
          <div class="flex flex-col gap-2">
            <p class="text-caption text-fg-muted">{{ content.where }}</p>
            <h2 class="text-h5 font-semibold">
              <div liteInlineEdit [label]="content.name" [value]="content.title" required></div>
            </h2>
            <p class="text-small">{{ content.text }}</p>
            <button
              liteButton
              size="sm"
              [variant]="done() ? 'secondary' : 'primary'"
              class="mt-2 self-start"
              (click)="state.set(done() ? 'doing' : 'done')"
            >
              <svg [liteIcon]="checkCircleStrokeIcon"></svg>{{ done() ? content.open : content.done }}
            </button>
          </div>
          <section aria-labelledby="task-steps">
            <div class="flex items-baseline justify-between gap-3">
              <h3 id="task-steps" class="text-small font-semibold">{{ content.steps }}</h3>
              <span
                class="text-caption text-fg-muted tabular-nums"
                >{{ content.count(steps().filter((step) => step.done).length, steps().length) }}</span
              >
            </div>
            <ul class="mt-2 flex flex-col">
              @for (step of steps(); track step.id) {
                <li>
                  <label class="flex cursor-pointer items-center gap-3 py-1.5 text-small">
                    <button
                      liteCheckbox
                      [checked]="step.done"
                      (checkedChange)="steps.set(steps().map((one) => (one.id === step.id ? { ...one, done: $event === true } : one)))"
                    ></button>
                    <span [class]="cn(step.done &amp;&amp; 'text-fg-muted line-through')">{{ step.label }}</span>
                  </label>
                </li>
              }
            </ul>
          </section>
          <section
            liteCommentThread
            [comments]="comments()"
            [me]="bima"
            [labels]="{ placeholder: content.reply }"
            [people]="[dina, bima, nadia]"
            [onReply]="(text) => comments.set([...comments(), { id: 'comment-' + (comments().length + 1), author: bima, text: text, time: 'Now', mine: true }])"
            [onEdit]="onCommentThreadEdit"
            [onDelete]="(id) => comments.set(comments().filter((one) => one.id !== id))"
            [onReact]="onCommentThreadReact"
          ></section>
        </div>
        <div class="flex flex-col gap-4 border-t border-line bg-surface p-5 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
          <div class="flex flex-col gap-1.5">
            <p class="text-caption font-medium text-fg-muted">{{ content.state }}</p>
            <ng-container liteSelect [(value)]="state">
              <button liteSelectTrigger [aria-label]="content.state">
                <span liteSelectValue></span>
              </button>
              <div *litePortal liteSelectContent>
                @for (item of Object.entries(content.states); track item[0]) {
                  @let id = item[0]; @let label = item[1];
                  <div liteSelectItem [value]="id">{{ label }}</div>
                }
              </div>
            </ng-container>
          </div>
          <div class="flex flex-col gap-1.5">
            <p class="text-caption font-medium text-fg-muted">{{ content.people }}</p>
            <div litePeoplePicker [aria-label]="content.people" [people]="[dina, bima, nadia]" [value]="['bima']"></div>
          </div>
          <div class="flex flex-col gap-1.5">
            <p class="text-caption font-medium text-fg-muted">{{ content.due }}</p>
            <button liteDatePicker [(value)]="due" [aria-label]="content.due" [placeholder]="content.noDate" [format]="day.format"></button>
          </div>
          <div class="flex flex-col gap-1.5">
            <p class="text-caption font-medium text-fg-muted">{{ content.tags }}</p>
            <div liteTagInput [aria-label]="content.tags" [value]="['Code', 'Phone']"></div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class TaskDetail {
  protected readonly state = signal("doing");
  protected readonly steps = signal(content.list);
  protected readonly comments = signal(content.comments);
  protected readonly due = signal<Date | undefined>(new Date(2027, 0, 6));
  protected readonly done = computed(() => this.state() === "done");
  protected readonly onCommentThreadEdit = (id: string, text: string) => {
    this.comments.set(this.comments().map((one) => (one.id === id ? { ...one, text, edited: true } : one)));
  };
  protected readonly onCommentThreadReact = (id: string, reactions: Reaction[]) => {
    this.comments.set(this.comments().map((one) => (one.id === id ? { ...one, reactions } : one)));
  };
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly cn = cn;
  protected readonly bima = bima;
  protected readonly dina = dina;
  protected readonly nadia = nadia;
  protected readonly Object = Object;
  protected readonly day = day;
}
