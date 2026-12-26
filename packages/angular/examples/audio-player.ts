import { Component } from "@angular/core";
import { AudioPlayer } from "@/components/ui/audio-player";

@Component({
  selector: "app-example",
  imports: [AudioPlayer],
  template: ` <div liteAudioPlayer src="/episode-4.mp3" title="Episode 4" artist="Lite sessions"></div> `,
})
export class Example {}
