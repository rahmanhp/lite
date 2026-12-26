import { Component, input } from "@angular/core";
import { AudioPlayer } from "@/components/ui/audio-player";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-audio-player-demo",
  imports: [AudioPlayer],
  host: { class: "contents" },
  template: `
    @if (kind() === "compact") {
      <div
        liteAudioPlayer
        size="compact"
        [src]="c.audio.src"
        [title]="c.audio.message"
        [peaks]="[...c.audio.peaks].filter((_, i) => i % 2 === 0)"
        class="max-w-80"
      ></div>
    } @else {
      <div
        liteAudioPlayer
        [src]="c.audio.src"
        [title]="c.audio.title"
        [artist]="c.audio.artist"
        [peaks]="kind() === 'wave' ? [...c.audio.peaks] : undefined"
        class="max-w-104"
      ></div>
    }
  `,
})
export class AudioPlayerDemo {
  readonly kind = input<"bar" | "compact" | "wave">("bar");
  protected readonly c = c;
}
