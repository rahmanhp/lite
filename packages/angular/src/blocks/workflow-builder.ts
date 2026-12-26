import { afterRenderEffect, Component, computed, ElementRef, signal, viewChild } from "@angular/core";
import {
  envelopeStrokeIcon,
  fileTextStrokeIcon,
  playSolidIcon,
  plusStrokeIcon,
  sparkleStrokeIcon,
  trashStrokeIcon,
  wrenchStrokeIcon,
} from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WorkflowCanvas, type WorkflowLink } from "@/components/ui/workflow-canvas";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

type Kind = "start" | "model" | "tool" | "mail";

type Step = { id: string; kind: Kind; title: string; does: string };

/** Example content: replace it with your own. */
const content = {
  title: "Answer new requests",
  test: "Test it",
  testing: "Testing",
  passed: "The test went through",
  add: "Add a step",
  kinds: { start: "Start", model: "Ask the assistant", tool: "Use a tool", mail: "Send an email" } as Record<Kind, string>,
  fresh: "New step",
  edit: "Step",
  name: "Name",
  does: "What it does",
  remove: "Remove step",
  removed: (name: string) => `Removed ${name}`,
  first: "The start of a workflow cannot be removed.",
  empty: "Pick a step to change it.",
  steps: [
    { id: "form", kind: "start", title: "New request", does: "Runs when someone sends the form." },
    { id: "sort", kind: "model", title: "Sort it", does: "Decide if this is a question or a bug." },
    { id: "ticket", kind: "tool", title: "Make a ticket", does: "Add it to the list of the support team." },
    { id: "send", kind: "mail", title: "Send answer", does: "Email the person who asked." },
  ] as Step[],
};

const ICONS: Record<Kind, Content> = {
  start: { icon: fileTextStrokeIcon },
  model: { icon: sparkleStrokeIcon },
  tool: { icon: wrenchStrokeIcon },
  mail: { icon: envelopeStrokeIcon },
};

/** An automation as a drawing: pick a step to change it, add one after it, and test the whole way before turning it on. */
@Component({
  selector: "app-workflow-builder",
  imports: [
    Button,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    Icon,
    Input,
    Label,
    Portal,
    Render,
    Textarea,
    WorkflowCanvas,
  ],
  host: { class: "contents" },
  template: `
    @let step = this.step();
    <div class="w-full max-w-240 @container">
      <div class="overflow-hidden rounded-lg border border-line bg-bg">
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <h2 class="text-small font-semibold">{{ content.title }}</h2>
            <p role="status" class="text-caption text-fg-muted">{{ testing() ? content.testing : message() }}</p>
          </div>
          <div class="flex gap-2">
            <ng-container liteDropdownMenu>
              <button liteDropdownMenuTrigger liteButton size="sm" variant="secondary" [attr.disabled]="testing() ? '' : null">
                <svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}
              </button>
              <div *litePortal liteDropdownMenuContent align="end" (closeAutoFocus)="onDropdownMenuContentCloseAutoFocus($event)">
                @for (kind of kinds; track kind) {
                  <div liteDropdownMenuItem (select)="add(kind)">
                    <ng-container *liteRender="ICONS[kind]; let text">{{ text }}</ng-container
                    >{{ content.kinds[kind] }}
                  </div>
                }
              </div>
            </ng-container>
            <button liteButton size="sm" [aria-disabled]="testing() || undefined" (click)="onButtonClick()">
              <svg [liteIcon]="playSolidIcon"></svg>{{ content.test }}
            </button>
          </div>
        </header>
        <div class="grid @min-[34rem]:grid-cols-[1fr_16rem]">
          <!-- A new number of steps is shown from the start again. -->
          @for (key of [steps().length]; track "" + key) {
            <div
              liteWorkflowCanvas
              [(value)]="chosen"
              class="h-120 rounded-none border-0"
              direction="down"
              [steps]="steps().map((item, i) => ({ id: item.id, title: item.title || content.fresh, details: content.kinds[item.kind], icon: ICONS[item.kind], status: at() === null ? undefined : i < (at() ?? 0) ? 'done' : i === at() ? 'running' : 'pending' }))"
              [links]="links()"
            ></div>
          }
          <aside [attr.aria-label]="content.edit" class="border-t border-line p-4 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
            @if (step) {
              <div class="flex flex-col gap-4">
                <p class="flex items-center gap-2 text-caption font-medium text-fg-muted [&_svg]:size-4">
                  <ng-container *liteRender="ICONS[step.kind]; let text">{{ text }}</ng-container
                  >{{ content.kinds[step.kind] }}
                </p>
                <div class="flex flex-col gap-1.5">
                  <label liteLabel for="workflow-name">{{ content.name }}</label>
                  <input
                    liteInput
                    id="workflow-name"
                    #nameRef
                    [value]="step.title"
                    (input)="change({ title: $any($event.target).value })"
                  />
                </div>
                <div class="flex flex-col gap-1.5">
                  <label liteLabel for="workflow-does">{{ content.does }}</label>
                  <textarea
                    liteTextarea
                    id="workflow-does"
                    [rows]="4"
                    [value]="step.does"
                    (input)="change({ does: $any($event.target).value })"
                  ></textarea>
                </div>
                @if (step.kind === "start") {
                  <p class="text-caption text-fg-muted">{{ content.first }}</p>
                } @else {
                  <button liteButton size="sm" variant="secondary" [attr.disabled]="testing() ? '' : null" (click)="onButtonClick2()">
                    <svg [liteIcon]="trashStrokeIcon"></svg>{{ content.remove }}
                  </button>
                }
              </div>
            } @else {
              <p class="text-small text-fg-muted">{{ content.empty }}</p>
            }
          </aside>
        </div>
      </div>
    </div>
  `,
})
export class WorkflowBuilder {
  protected readonly steps = signal(content.steps);
  protected readonly chosen = signal<string | undefined>("sort");
  protected readonly message = signal("");
  // The step the test is at. The example plays it; follow your own run here instead.
  protected readonly at = signal<number | null>(null);
  private count = 0;
  private readonly nameRef = viewChild<unknown, ElementRef<HTMLInputElement>>("nameRef", { read: ElementRef });
  protected readonly name = elementOf(this.nameRef);
  protected readonly step = computed(() => this.steps().find((item) => item.id === this.chosen()));
  protected readonly testing = computed(() => {
    const at = this.at();
    return at !== null && at < this.steps().length;
  });
  protected readonly total = computed(() => this.steps().length);
  protected readonly links = computed<WorkflowLink[]>(() =>
    this.steps()
      .slice(1)
      .map((item, i) => ({ from: this.steps()[i].id, to: item.id })),
  );
  protected change(part: Partial<Step>) {
    this.steps.set(this.steps().map((item) => (item.id === this.chosen() ? { ...item, ...part } : item)));
  }
  protected add(kind: Kind) {
    const step = this.step();
    this.count += 1;
    const id = `step-${this.count}`;
    const after = step ? this.steps().indexOf(step) + 1 : this.steps().length;
    this.steps.set([...this.steps().slice(0, after), { id, kind, title: content.fresh, does: "" }, ...this.steps().slice(after)]);
    this.chosen.set(id);
    this.at.set(null);
    this.message.set("");
  }
  protected onDropdownMenuContentCloseAutoFocus(event: Event) {
    // A new step is named first.
    if (this.step()?.title !== content.fresh) return;
    event.preventDefault();
    this.name()?.select();
  }
  protected onButtonClick() {
    if (this.testing()) return;
    this.message.set("");
    this.at.set(0);
  }
  protected onButtonClick2() {
    const gone = this.step();
    if (!gone) return;
    const before = this.steps()[this.steps().indexOf(gone) - 1];
    this.steps.set(this.steps().filter((item) => item !== gone));
    this.chosen.set(before.id);
    this.at.set(null);
    this.message.set(content.removed(gone.title));
    this.name()?.focus();
  }
  protected readonly kinds: Kind[] = ["model", "tool", "mail"];
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly ICONS = ICONS;
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly trashStrokeIcon = trashStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const now = this.at();
      if (now === null || now >= this.total()) return;
      const timer = setTimeout(() => {
        this.at.set(now + 1);
        if (now + 1 === this.total()) this.message.set(content.passed);
      }, 900);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
