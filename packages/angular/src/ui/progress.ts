import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

const track = "relative h-1.5 w-full overflow-hidden rounded-full bg-muted";

/** Figma `Web / Progress`: 6px `muted` track, `primary` bar (`success` at 100%), optional label row. */
@Component({
  selector: "[liteProgress]",
  imports: [NgTemplateOutlet, Render],
  // Without a label, the element is the bar itself.
  host: {
    "[attr.role]": "label() ? null : 'progressbar'",
    "[attr.data-slot]": "label() ? null : 'progress'",
    "[attr.aria-label]": "label() ? null : ariaLabel()",
    "[attr.aria-labelledby]": "label() ? null : ariaLabelledby()",
    "[attr.aria-valuemin]": "label() ? null : 0",
    "[attr.aria-valuemax]": "label() ? null : 100",
    "[attr.aria-valuenow]": "label() ? null : value()",
    "[attr.aria-valuetext]": "label() ? null : now() + '%'",
    "[class]": "classes()",
  },
  template: `
    <ng-template #bar>
      <div
        [class]="cn('h-full rounded-full transition-[width]', value() >= 100 ? 'bg-success' : 'bg-primary')"
        [style]="{ width: Math.min(100, Math.max(0, value())) + '%' }"
      ></div>
    </ng-template>
    @if (label()) {
      <div class="flex items-center justify-between gap-2 text-caption">
        <span [attr.id]="labelId" class="font-medium text-fg">
          <ng-container *liteRender="label(); let text">{{ text }}</ng-container>
        </span>
        <span aria-hidden="true" class="text-fg-muted">{{ now() }}%</span>
      </div>
      <div
        role="progressbar"
        data-slot="progress"
        [attr.aria-labelledby]="labelId"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="value()"
        [attr.aria-valuetext]="now() + '%'"
        [class]="track"
      >
        <ng-container [ngTemplateOutlet]="bar" />
      </div>
    } @else {
      <ng-container [ngTemplateOutlet]="bar" />
    }
  `,
})
export class Progress {
  /** 0 to 100. */
  readonly value = input.required({ transform: numberAttribute });
  /** Visible label above the bar, with the percentage. Without it, pass `aria-label`. */
  readonly label = input<Content>();
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  protected readonly labelId = uid();
  protected readonly now = computed(() => Math.round(this.value()));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(this.label() ? "flex w-full flex-col gap-1.5" : track, this.userClass()));
  protected readonly cn = cn;
  protected readonly track = track;
  protected readonly Math = Math;
}
