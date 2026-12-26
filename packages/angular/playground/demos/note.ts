import { Component, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";

@Component({
  selector: "app-note",
  imports: [Render],
  host: { class: "contents" },
  template: `
    <div [class]="cn('flex items-center gap-3 rounded-lg border border-line bg-bg p-3 text-left shadow-sm', userClass())">
      <span
        aria-hidden="true"
        class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-5"
      >
        @if (icon()) {
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        } @else {
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        }
      </span>
      <span class="flex min-w-0 flex-1 flex-col">
        <span class="truncate text-small font-medium text-fg">{{ title() }}</span>
        <span class="truncate text-caption text-fg-muted">{{ text() }}</span>
      </span>
      @if (time()) {
        <span class="shrink-0 self-start text-caption text-fg-muted">{{ time() }}</span>
      }
    </div>
  `,
})
export class Note {
  readonly icon = input<Content>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly time = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
}
