import { Component, input } from "@angular/core";

/** A labeled example over the whole width: these components are too big for a row with a label beside it. */
@Component({
  selector: "app-example",
  host: { class: "contents" },
  template: `
    <div class="flex flex-col gap-3">
      <p class="text-caption text-fg-muted">{{ label() }}</p>
      <div class="flex w-full max-w-200 flex-col items-start">
        <ng-content />
      </div>
    </div>
  `,
})
export class Example {
  readonly label = input.required<string>();
}
