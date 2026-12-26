import { Component, signal } from "@angular/core";
import { VoiceInput } from "@/components/ui/voice-input";

@Component({
  selector: "app-example",
  imports: [VoiceInput],
  template: `
    <div liteVoiceInput [status]="status()" [stream]="stream()" (start)="start()" [onCancel]="cancel" [onFinish]="finish"></div>
  `,
})
export class Example {
  protected readonly status = signal<"idle" | "listening" | "error">("idle");
  protected readonly stream = signal<MediaStream | null>(null);

  protected async start() {
    try {
      this.stream.set(await navigator.mediaDevices.getUserMedia({ audio: true }));
      this.status.set("listening");
    } catch {
      this.status.set("error");
    }
  }
}
