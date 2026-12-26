import { Component, DestroyRef, inject, input, linkedSignal, signal } from "@angular/core";
import { VoiceInput } from "@/components/ui/voice-input";
import { agentDemo as c } from "@/content/agent-demo";
import { useSpeech } from "./shared";

@Component({
  selector: "app-voice-input-demo",
  imports: [VoiceInput],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-100 flex-col items-center gap-4">
      <div
        liteVoiceInput
        class="justify-center"
        [status]="statusNow()"
        [level]="level()"
        (start)="onVoiceInputStart()"
        [onCancel]="() => statusNow.set('idle')"
        [onFinish]="onVoiceInputFinish"
      ></div>
      <p role="status" class="min-h-5 text-small text-fg-muted">
        @if (result()) {
          {{ c.voice.said }}&ngsp;<span class="text-fg">{{ result() }}</span>
        }
      </p>
    </div>
  `,
})
export class VoiceInputDemo {
  readonly status = input<"error" | "listening" | "idle" | "processing">("idle");
  protected readonly statusNow = linkedSignal<"error" | "listening" | "idle" | "processing">(() => this.status());
  protected readonly result = signal("");
  protected readonly level = useSpeech(() => this.statusNow() === "listening");
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected onVoiceInputStart() {
    this.result.set("");
    this.statusNow.set("listening");
  }
  protected readonly onVoiceInputFinish = () => {
    this.statusNow.set("processing");
    this.timer = setTimeout(() => {
      this.statusNow.set("idle");
      this.result.set(c.voice.result);
    }, 1400);
  };
  protected readonly c = c;
  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
}
