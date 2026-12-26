import { afterRenderEffect, Component, signal } from "@angular/core";
import { fill } from "@/components/ui/input-utils";
import { LiveCursors } from "@/components/ui/live-cursors";
import { dataDemo as c } from "@/content/data-demo";
import { PATHS } from "./shared";

@Component({
  selector: "app-live-cursors-demo",
  imports: [LiveCursors],
  host: { class: "contents" },
  template: `
    @let me = this.me();
    <div class="flex w-full max-w-140 flex-col gap-3">
      <div
        liteLiveCursors
        [onMove]="(event) => this.me.set(event)"
        class="overflow-hidden rounded-lg border border-line bg-bg"
        [cursors]="PATHS.map(run)"
      >
        <div class="flex min-h-64 flex-col gap-3 p-6 text-left">
          <p class="text-h4 text-fg">{{ c.cursors.title }}</p>
          <p class="text-small text-fg-muted">{{ c.cursors.text }}</p>
          <span class="h-2 w-full rounded-full bg-muted"></span>
          <span class="h-2 w-5/6 rounded-full bg-muted"></span>
          <span class="h-2 w-2/3 rounded-full bg-muted"></span>
        </div>
      </div>
      <p class="text-caption text-fg-muted tabular-nums">{{ me ? fill(c.cursors.you, me) : c.cursors.out }}</p>
    </div>
  `,
})
export class LiveCursorsDemo {
  protected readonly step = signal(0);
  protected readonly me = signal<{ x: number; y: number } | null>(null);
  protected readonly run = (path: number[][], i: number) => {
    const [x, y] = path[this.step() % path.length];
    return {
      id: c.people[i].id,
      name: c.people[i].name,
      x,
      y,
      color: i ? "green" : "red",
      message: i && this.step() % 4 === 2 ? c.cursors.message : undefined,
    };
  };
  protected readonly PATHS = PATHS;
  protected readonly c = c;
  protected readonly fill = fill;
  constructor() {
    afterRenderEffect((onCleanup) => {
      // People who asked for less motion see the cursors stand still.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const timer = setInterval(() => this.step.set(this.step() + 1), 1400);
      onCleanup(() => clearInterval(timer));
    });
  }
}
