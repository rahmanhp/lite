import { Component, input } from "@angular/core";

/** One component on the preview page: a heading with an anchor and its examples. */
@Component({
  selector: "app-preview-section",
  host: { class: "contents" },
  template: `
    <section [attr.id]="id()" [attr.aria-labelledby]="id() + '-title'" class="flex scroll-mt-8 flex-col gap-6 border-t border-line pt-10">
      <h2 [attr.id]="id() + '-title'" class="text-h4">{{ title() }}</h2>
      <ng-content />
    </section>
  `,
})
export class PreviewSection {
  readonly id = input.required<string>();
  readonly title = input.required<string>();
}
