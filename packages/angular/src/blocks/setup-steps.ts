import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Step, Stepper } from "@/components/ui/stepper";
import { Portal } from "@/lib/overlay";
import { Item } from "@/lib/render";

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

@Component({
  selector: "app-setup-steps",
  imports: [
    Button,
    Card,
    Field,
    FieldControl,
    FieldLabel,
    Input,
    Item,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Step,
    Stepper,
  ],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-140 gap-5 p-6">
      <ol liteStepper [aria-label]="content.label">
        @for (step of content.steps; track step; let i = $index) {
          <li
            *liteItem="step"
            liteStep
            [index]="i + 1"
            [status]="i < CURRENT ? 'done' : i === CURRENT ? 'current' : 'upcoming'"
            [statusLabel]="i < CURRENT ? content.done : i === CURRENT ? content.current : undefined"
          >
            {{ step }}
          </li>
        }
      </ol>
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div liteField>
        <label liteFieldLabel>{{ content.name }}</label>
        <input liteFieldControl liteInput [value]="content.nameValue" />
      </div>
      <div liteField>
        <label liteFieldLabel>{{ content.size }}</label>
        <ng-container liteSelect value="small">
          <button liteFieldControl liteSelectTrigger>
            <span liteSelectValue></span>
          </button>
          <div *litePortal liteSelectContent>
            @for (item of Object.entries(content.sizes); track item[0]) {
              @let value = item[0]; @let label = item[1];
              <div liteSelectItem [value]="value">{{ label }}</div>
            }
          </div>
        </ng-container>
      </div>
      <div class="flex justify-between gap-3">
        <button liteButton variant="secondary">{{ content.back }}</button>
        <button liteButton>{{ content.next }}</button>
      </div>
    </div>
  `,
})
export class SetupSteps {
  protected readonly content = content;
  protected readonly CURRENT = CURRENT;
  protected readonly Object = Object;
}
