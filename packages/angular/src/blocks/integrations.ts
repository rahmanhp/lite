import { Component, computed, signal } from "@angular/core";
import {
  calendarStrokeIcon,
  chatCircleStrokeIcon,
  cloudStrokeIcon,
  creditCardStrokeIcon,
  envelopeStrokeIcon,
  gitBranchStrokeIcon,
} from "@liteds/icons-angular";
import { Link } from "@/components/ui/link";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Works with the tools you have",
  lead: "Connect them in a minute. No code needed.",
  filter: "Kind of tool",
  kinds: { all: "All", talk: "Talk", build: "Build", run: "Run" },
  shown: (count: number) => `${count} integrations`,
  tools: [
    { name: "Team chat", kind: "talk", text: "Post updates to a channel." },
    { name: "Email", kind: "talk", text: "Turn a message into a task." },
    { name: "Calendar", kind: "talk", text: "See due dates next to events." },
    { name: "Code host", kind: "build", text: "Link branches to tasks." },
    { name: "Cloud storage", kind: "build", text: "Attach files where they are." },
    { name: "Payments", kind: "run", text: "Send an invoice from a project." },
  ],
  more: "See all integrations",
} as const;

const ICONS = [chatCircleStrokeIcon, envelopeStrokeIcon, calendarStrokeIcon, gitBranchStrokeIcon, cloudStrokeIcon, creditCardStrokeIcon];

/** The tools a product connects to, with a filter by kind. */
@Component({
  selector: "app-integrations",
  imports: [Icon, Link, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <section class="flex w-full flex-col items-center gap-6 @container">
      <div class="text-center">
        <h2 class="text-h2 font-semibold text-balance">{{ content.title }}</h2>
        <p class="mt-2 text-body text-fg-muted">{{ content.lead }}</p>
      </div>
      <div
        liteToggleGroup
        type="single"
        size="sm"
        [aria-label]="content.filter"
        [value]="kind()"
        (valueChange)="$event ? kind.set($any($event)) : null"
      >
        @for (item of Object.entries(content.kinds); track item[0]) {
          @let value = item[0]; @let label = item[1];
          <button liteToggleGroupItem [value]="value">{{ label }}</button>
        }
      </div>
      <p role="status" class="sr-only">{{ content.shown(tools().length) }}</p>
      <ul class="grid w-full gap-3 @min-[30rem]:grid-cols-2 @sm:grid-cols-3">
        @for (item of tools(); track item.name) {
          @let name = item.name;
          @let text = item.text;
          @let Icon = item.Icon;
          <li>
            <a href="#" class="flex h-full items-start gap-3 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-bg">
                <svg [liteIcon]="Icon" class="size-5"></svg>
              </span>
              <span>
                <span class="block text-small font-semibold">{{ name }}</span>
                <span class="block text-caption text-fg-muted">{{ text }}</span>
              </span>
            </a>
          </li>
        }
      </ul>
      <a liteLink href="#" class="text-small">{{ content.more }}</a>
    </section>
  `,
})
export class Integrations {
  protected readonly kind = signal("all");
  protected readonly tools = computed(() =>
    content.tools.map((tool, i) => ({ ...tool, Icon: ICONS[i] })).filter((tool) => this.kind() === "all" || tool.kind === this.kind()),
  );
  protected readonly content = content;
  protected readonly Object = Object;
}
