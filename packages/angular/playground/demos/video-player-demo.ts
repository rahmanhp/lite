import { Component } from "@angular/core";
import { VideoPlayer } from "@/components/ui/video-player";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-video-player-demo",
  imports: [VideoPlayer],
  host: { class: "contents" },
  template: `
    <div
      liteVideoPlayer
      [src]="c.video.src"
      [title]="c.video.title"
      [captions]="[{ src: c.video.captions, language: 'en', label: c.video.language }]"
      class="max-w-160"
    ></div>
  `,
})
export class VideoPlayerDemo {
  protected readonly c = c;
}
