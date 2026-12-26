import { Component, signal } from "@angular/core";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { VoiceOrb, type VoiceOrbStatus } from "@/components/ui/voice-orb";
import { agentDemo as c } from "@/content/agent-demo";
import { useSpeech } from "./shared";

@Component({
  selector: "app-voice-orb-demo",
  imports: [ToggleGroup, ToggleGroupItem, VoiceOrb],
  host: { class: "contents" },
  template: `
    <div class="flex flex-col items-center gap-8">
      <div liteVoiceOrb [status]="status()" [level]="level()" showLabel></div>
      <div
        liteToggleGroup
        type="single"
        [value]="status()"
        (valueChange)="$event ? status.set($any($event)) : null"
        [aria-label]="c.voice.pick"
        class="max-w-full"
      >
        @for (name of $any(Object.keys(c.voice.states)); track name) {
          <button liteToggleGroupItem [value]="name" class="max-sm:px-2 max-sm:text-caption">{{ c.voice.states[name] }}</button>
        }
      </div>
    </div>
  `,
})
export class VoiceOrbDemo {
  protected readonly status = signal<VoiceOrbStatus>("idle");
  protected readonly level = useSpeech(() => this.status() === "listening" || this.status() === "speaking");
  protected readonly c = c;
  protected readonly Object = Object;
}
