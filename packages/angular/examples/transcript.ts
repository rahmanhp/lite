import { Component } from "@angular/core";
import { Transcript } from "@/components/ui/transcript";

@Component({
  selector: "app-example",
  imports: [Transcript],
  template: `
    <div
      liteTranscript
      [segments]="[{ id: '1', speaker: 'Maya', start: 0, end: 4, text: 'Thanks for joining.' }]"
      [time]="time"
      [onSeek]="(time) => seek(time)"
    ></div>
  `,
})
export class Example {}
