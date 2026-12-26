import { afterRenderEffect, booleanAttribute, Component, computed, input, signal } from "@angular/core";
import { pauseSolidIcon, playSolidIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Transcript, type TranscriptSegment } from "@/components/ui/transcript";
import { agentDemo as c } from "@/content/agent-demo";
import { Icon } from "@/lib/icon";
import { RunButton } from "./run-button";
import { useRun } from "./shared";

const segments: TranscriptSegment[] = [...c.transcript];

const end = segments[segments.length - 1].end;

@Component({
  selector: "app-transcript-demo",
  imports: [Button, Icon, RunButton, Transcript],
  host: { class: "contents" },
  template: `
    @if (live()) {
      <div class="flex w-full flex-col items-center gap-4 max-w-120">
        <div
          liteTranscript
          class="h-60"
          [segments]="segments.slice(0, Math.max(1, run().step)).map((segment, i) => ({ ...segment, interim: run().running && i === run().step - 1 }))"
        ></div>
        <app-run-button [run]="run()"></app-run-button>
      </div>
    } @else {
      <div class="flex w-full flex-col items-center gap-4 max-w-120">
        <div liteTranscript class="h-60" [segments]="segments" [time]="time()" [onSeek]="(event) => time.set(event)"></div>
        <button liteButton size="sm" variant="secondary" (click)="onButtonClick()">
          @if (on()) {
            <svg [liteIcon]="pauseSolidIcon"></svg>
          } @else {
            <svg [liteIcon]="playSolidIcon"></svg>
          }
          {{ on() ? c.pause : c.play }}
        </button>
      </div>
    }
  `,
})
export class TranscriptDemo {
  readonly live = input(false, { transform: booleanAttribute });
  protected readonly time = signal(5.6);
  protected readonly playing = signal(false);
  protected readonly on = computed(() => this.playing() && this.time() < end);
  protected readonly run = useRun(() => 3, segments.length, 1600);
  protected onButtonClick() {
    if (this.time() >= end) this.time.set(0);
    this.playing.set(!this.on());
  }
  protected readonly segments = segments;
  protected readonly Math = Math;
  protected readonly pauseSolidIcon = pauseSolidIcon;
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly c = c;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.playing()) return;
      const timer = setInterval(() => this.time.set(Math.min(end, this.time() + 0.1)), 100);
      onCleanup(() => clearInterval(timer));
    });
  }
}
