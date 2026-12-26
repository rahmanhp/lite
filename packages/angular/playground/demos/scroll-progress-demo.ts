import { Component, ElementRef, viewChild } from "@angular/core";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
import { navigationDemo as c } from "@/content/navigation-demo";
import { elementOf } from "@/lib/reactive";

@Component({
  selector: "app-scroll-progress-demo",
  imports: [ScrollProgress, ScrollToTop],
  host: { class: "contents" },
  template: `
    <div class="relative w-full max-w-120 overflow-hidden rounded-lg border border-line bg-bg text-left">
      <div
        #areaRef
        role="region"
        [attr.aria-label]="c.progress.label"
        tabindex="0"
        class="relative h-72 overflow-y-auto focus-visible:-outline-offset-2"
      >
        <div liteScrollProgress [target]="area()"></div>
        <div class="flex flex-col gap-4 p-6">
          <p class="text-h4 text-fg">{{ c.progress.title }}</p>
          @for (text of c.progress.paragraphs; track text) {
            <p class="text-body text-fg-muted">{{ text }}</p>
          }
        </div>
      </div>
      <button liteScrollToTop [target]="area()" class="absolute right-4 bottom-4"></button>
    </div>
  `,
})
export class ScrollProgressDemo {
  private readonly areaRef = viewChild<unknown, ElementRef<HTMLDivElement>>("areaRef", { read: ElementRef });
  protected readonly area = elementOf(this.areaRef);
  protected readonly c = c;
}
