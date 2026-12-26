import { booleanAttribute, Component, ElementRef, input, viewChild } from "@angular/core";
import { TextReveal } from "@/components/ui/text-reveal";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import { elementOf } from "@/lib/reactive";
import { Again } from "./again";
import { BIG } from "./shared";

@Component({
  selector: "app-text-reveal-demo",
  imports: [Again, TextReveal],
  host: { class: "contents" },
  template: `
    @if (!scroll()) {
      <app-again>
        <p liteTextReveal [class]="cn(BIG, 'max-w-140 text-center')">{{ c.reveal.title }}</p>
      </app-again>
    } @else {
      <div
        #areaRef
        role="region"
        [attr.aria-label]="c.reveal.label"
        tabindex="0"
        class="h-80 w-full max-w-140 overflow-y-auto rounded-lg border border-line bg-bg px-6 text-left focus-visible:-outline-offset-2"
      >
        <p class="flex h-64 items-center justify-center text-small text-fg-muted">{{ c.reveal.hint }}</p>
        <p liteTextReveal by="scroll" [target]="area()" class="text-h2">{{ c.reveal.text }}</p>
        <div class="h-56"></div>
      </div>
    }
  `,
})
export class TextRevealDemo {
  readonly scroll = input(false, { transform: booleanAttribute });
  private readonly areaRef = viewChild<unknown, ElementRef<HTMLDivElement>>("areaRef", { read: ElementRef });
  protected readonly area = elementOf(this.areaRef);
  protected readonly cn = cn;
  protected readonly BIG = BIG;
  protected readonly c = c;
}
