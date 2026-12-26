import { Component, input } from "@angular/core";

/** A labeled row of examples (a variant, a size or a state). */
@Component({
  selector: "app-preview-row",
  host: { class: "contents" },
  template: `
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
      <p class="w-28 shrink-0 text-caption text-fg-muted">{{ label() }}</p>
      <div class="flex flex-wrap items-center gap-3">
        <ng-content />
      </div>
    </div>
  `,
})
export class PreviewRow {
  readonly label = input.required<string>();
}
