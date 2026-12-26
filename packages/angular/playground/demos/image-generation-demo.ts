import { Component, computed, input, linkedSignal, signal } from "@angular/core";
import { type GeneratedImage, ImageGeneration } from "@/components/ui/image-generation";
import { agentDemo as c } from "@/content/agent-demo";
import { RunButton } from "./run-button";
import { useRun } from "./shared";

const { items, prompt } = c.images;

/** `state` shows one still moment; without it, Run plays the whole way. */
@Component({
  selector: "app-image-generation-demo",
  imports: [ImageGeneration, RunButton],
  host: { class: "contents" },
  template: `
    @if (state()) {
      <figure liteImageGeneration class="max-w-100" [images]="images()" [onRetry]="() => failed.set(false)"></figure>
    } @else {
      <div class="flex w-full flex-col items-center gap-4 max-w-100">
        <figure
          liteImageGeneration
          selectable
          [(value)]="chosen"
          [images]="images()"
          [prompt]="prompt"
          [onDownload]="() => undefined"
        ></figure>
        <app-run-button [run]="run()" again></app-run-button>
      </div>
    }
  `,
})
export class ImageGenerationDemo {
  readonly state = input<"error" | "creating">();
  protected readonly chosen = signal<string | undefined>(undefined);
  protected readonly run = useRun(() => 26, 26, 200);
  protected readonly failed = linkedSignal(() => this.state() === "error");
  protected readonly images = computed<GeneratedImage[]>(() => {
    const state = this.state();
    if (state)
      return [
        state === "creating"
          ? { ...items[0], status: "creating", progress: 45 }
          : { ...items[0], status: this.failed() ? "error" : "done" },
        state === "creating" ? { ...items[1], status: "waiting", src: undefined } : items[1],
      ];
    return items.map((image, i): GeneratedImage => {
      // Each image starts a little after the one before it.
      const progress = Math.min(100, Math.max(0, (this.run().step - 2 - i * 2) * 6));
      if (progress >= 100 || !this.run().running) return { ...image, status: "done" };
      return { ...image, status: progress > 0 ? "creating" : "waiting", progress, src: progress > 20 ? image.src : undefined };
    });
  });
  protected readonly prompt = prompt;
}
