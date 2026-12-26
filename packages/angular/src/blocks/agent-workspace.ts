import { afterRenderEffect, Component, computed, signal } from "@angular/core";
import { globeSimpleStrokeIcon } from "@liteds/icons-angular";
import { Approval } from "@/components/ui/approval";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Conversation } from "@/components/ui/conversation";
import { Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { TaskList } from "@/components/ui/task-list";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Agent workspace",
  views: "View",
  view: { talk: "Work", result: "Result" },
  talk: "Conversation",
  ask: "Make a page for our open day on 16 January.",
  answer: "The page is ready to look at.",
  tasks: [
    { id: "read", title: "Read the notes" },
    { id: "write", title: "Write the page" },
    { id: "check", title: "Check it on a phone" },
    { id: "publish", title: "Put it online" },
  ],
  publish: { title: "Put this page online?", details: "Anyone with the link can see it." },
  online: "The page is online",
  kept: "The page stays private",
  change: "Ask for a change",
  noted: "Changed. Have a look at version 2.",
  page: { title: "Open day page", type: "Web page" },
  versions: [
    { title: "Come and see the studio", date: "16 January, 10:00 to 16:00", text: "Meet the team, try the tools and take a print home." },
    {
      title: "An open day for everyone",
      date: "16 January, 10:00 to 16:00",
      text: "Meet the team, try the tools and take a print home. Children are welcome.",
    },
  ],
};

/** An agent at work: the conversation and its tasks on one side, what it makes on the other. Narrow screens switch between them. */
@Component({
  selector: "app-agent-workspace",
  imports: [Approval, ArtifactPanel, Conversation, Icon, Message, PromptInput, TaskList, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <section [attr.aria-label]="content.title" class="w-full @container">
      <div
        liteToggleGroup
        type="single"
        size="sm"
        class="mb-3 @min-[38rem]:hidden"
        [aria-label]="content.views"
        [value]="view()"
        (valueChange)="$event ? view.set($any($event)) : null"
      >
        @for (item of Object.entries(content.view); track item[0]) {
          @let value = item[0]; @let label = item[1];
          <button liteToggleGroupItem [value]="value">{{ label }}</button>
        }
      </div>
      <div class="flex h-150 gap-3">
        <div
          [class]="
            cn(
              'min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg @min-[38rem]:flex @min-[38rem]:w-72 @min-[38rem]:shrink-0 @md:w-88',
              view() === 'talk' ? 'flex w-full' : 'hidden'
            )
          "
        >
          <div liteConversation [aria-label]="content.talk" class="flex-1">
            <div liteMessage from="user">{{ content.ask }}</div>
            <div
              liteTaskList
              class="shrink-0"
              [tasks]="content.tasks.map((task, i) => ({ ...task, status: i < 3 ? 'done' : online() ? 'done' : publish() === 'approved' ? 'running' : publish() === 'denied' ? 'skipped' : 'waiting' }))"
            ></div>
            <div liteMessage>{{ content.answer }}</div>
            <div
              liteApproval
              class="shrink-0"
              [title]="content.publish.title"
              [details]="content.publish.details"
              [allowAlways]="false"
              [status]="publish()"
              [result]="publish() === 'denied' ? content.kept : online() ? content.online : undefined"
              (allow)="publish.set('approved')"
              [onDeny]="() => publish.set('denied')"
            ></div>
            @for (text of asked(); track $index; let i = $index) {
              <div liteMessage from="user">{{ text }}</div>
            }
            @if (asked().length > 0 && !writing()) {
              <div liteMessage>{{ content.noted }}</div>
            }
          </div>
          <div class="p-3 pt-0">
            <form
              litePromptInput
              [(value)]="draft"
              [status]="writing() ? 'writing' : 'ready'"
              [labels]="{ placeholder: content.change }"
              (stop)="writing.set(false)"
              (send)="onPromptInputSend()"
            ></form>
          </div>
        </div>
        <div [class]="cn('min-w-0 flex-1 @min-[38rem]:block', view() === 'result' ? 'block' : 'hidden')">
          <section
            liteArtifactPanel
            [(version)]="version"
            [title]="content.page.title"
            [type]="content.page.type"
            [status]="writing() ? 'writing' : 'ready'"
            [versions]="versions()"
            [code]="'<main>\\n  <p>' + page().date + '</p>\\n  <h1>' + page().title + '</h1>\\n  <p>' + page().text + '</p>\\n</main>'"
            [icon]="iconContent"
            [preview]="previewContent"
          >
            <ng-template #iconContent> <svg [liteIcon]="globeSimpleStrokeIcon"></svg> </ng-template
            ><ng-template #previewContent>
              <div class="flex min-h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <p class="rounded-full bg-primary-subtle px-3 py-1 text-caption font-medium text-link">{{ page().date }}</p>
                <p class="text-h3 font-semibold text-balance">{{ page().title }}</p>
                <p class="max-w-80 text-small text-fg-muted">{{ page().text }}</p>
              </div>
            </ng-template>
          </section>
        </div>
      </div>
    </section>
  `,
})
export class AgentWorkspace {
  protected readonly view = signal("talk");
  protected readonly publish = signal<"waiting" | "approved" | "denied">("waiting");
  protected readonly online = signal(false);
  protected readonly draft = signal("");
  protected readonly asked = signal<string[]>([]);
  protected readonly writing = signal(false);
  protected readonly version = signal(0);
  protected readonly versions = signal(1);
  protected readonly page = computed(() => content.versions[this.version()]);
  protected onPromptInputSend() {
    this.asked.set([...this.asked(), this.draft().trim()]);
    this.draft.set("");
    this.writing.set(true);
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly cn = cn;
  protected readonly globeSimpleStrokeIcon = globeSimpleStrokeIcon;
  constructor() {
    // The example plays the work. Follow your agent here instead.
    afterRenderEffect((onCleanup) => {
      if (this.publish() !== "approved" || this.online()) return;
      const timer = setTimeout(() => this.online.set(true), 1500);
      onCleanup(() => clearTimeout(timer));
    });
    afterRenderEffect((onCleanup) => {
      if (!this.writing()) return;
      const timer = setTimeout(() => {
        this.writing.set(false);
        this.versions.set(2);
        this.version.set(1);
      }, 1500);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
