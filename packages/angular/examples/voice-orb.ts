import { Component } from "@angular/core";
import { VoiceOrb } from "@/components/ui/voice-orb";

@Component({
  selector: "app-example",
  imports: [VoiceOrb],
  template: ` <div liteVoiceOrb status="listening" [stream]="microphone" size="lg" showLabel></div> `,
})
export class Example {}
