import { Component, input } from "@angular/core";
import { Step, Stepper } from "@/components/ui/stepper";
import { Item } from "@/lib/render";
import { s, STEP_KEYS } from "./shared";

@Component({
  selector: "app-preview-stepper",
  imports: [Item, Step, Stepper],
  host: { class: "contents" },
  template: `
    <ol liteStepper [orientation]="orientation()" [aria-label]="s.stepper.label + ' (' + s.stepper.types[orientation()] + ')'">
      @for (key of STEP_KEYS; track key; let i = $index) {
        <li
          *liteItem="key"
          liteStep
          [index]="i + 1"
          [status]="i < 1 ? 'done' : i === 1 ? 'current' : 'upcoming'"
          [statusLabel]="i < 1 ? s.stepper.completed : undefined"
        >
          {{ s.stepper.steps[key] }}
        </li>
      }
    </ol>
  `,
})
export class PreviewStepper {
  readonly orientation = input.required<"horizontal" | "vertical">();
  protected readonly s = s;
  protected readonly STEP_KEYS = STEP_KEYS;
}
