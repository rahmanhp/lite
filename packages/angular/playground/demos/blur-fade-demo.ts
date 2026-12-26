import { Component } from "@angular/core";
import { BlurFade } from "@/components/ui/blur-fade";
import { effectsDemo as c } from "@/content/effects-demo";
import { Again } from "./again";

@Component({
  selector: "app-blur-fade-demo",
  imports: [Again, BlurFade],
  host: { class: "contents" },
  template: `
    <app-again>
      <div class="grid w-full max-w-160 gap-4 sm:grid-cols-3">
        @for (item of c.fade.items; track item.title; let i = $index) {
          @let title = item.title; @let text = item.text;
          <div liteBlurFade [delay]="i * 120">
            <div class="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-5 text-left">
              <p class="text-h6 text-fg">{{ title }}</p>
              <p class="text-small text-fg-muted">{{ text }}</p>
            </div>
          </div>
        }
      </div>
    </app-again>
  `,
})
export class BlurFadeDemo {
  protected readonly c = c;
}
