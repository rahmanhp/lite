import { Component } from "@angular/core";
import { VideoPlayer } from "@/components/ui/video-player";

@Component({
  selector: "app-example",
  imports: [VideoPlayer],
  template: `
    <div
      liteVideoPlayer
      src="/tour.mp4"
      title="A tour of the app"
      poster="/tour.jpg"
      [captions]="[{ src: '/tour.vtt', language: 'en', label: 'English' }]"
    ></div>
  `,
})
export class Example {}
