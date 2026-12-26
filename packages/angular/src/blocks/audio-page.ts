import { Component, computed, signal } from "@angular/core";
import { playStrokeIcon } from "@liteds/icons-angular";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. The file is a short sample that comes with Lite. */
const content = {
  show: "Small talks",
  about: "People who make things, ten minutes at a time. New on Mondays.",
  follow: "Follow",
  following: "Following",
  src: "/demo/morning.mp3",
  tabs: "About this episode",
  notes: "Notes",
  words: "Transcript",
  more: "More episodes",
  play: "Play",
  episodes: [
    {
      id: "14",
      title: "A slow morning",
      detail: "Episode 14 · 21 December",
      length: "10 min",
      notes: [
        "Why Dina starts every day without a screen, and what she draws instead.",
        "Her three tools: a pencil, a kitchen timer and a window.",
      ],
      words: [
        ["Host", "What do you do first in the morning?"],
        ["Dina", "I make tea, and I look outside until it is cold enough to drink."],
      ],
    },
    {
      id: "13",
      title: "Wood remembers",
      detail: "Episode 13 · 14 December",
      length: "12 min",
      notes: ["Bima on shelves, mistakes and measuring twice."],
      words: [
        ["Host", "How did you begin?"],
        ["Bima", "With a chair that fell apart."],
      ],
    },
    {
      id: "12",
      title: "One color a week",
      detail: "Episode 12 · 7 December",
      length: "9 min",
      notes: ["Nadia painted with one color at a time for a year."],
      words: [
        ["Host", "Which one was the hardest?"],
        ["Nadia", "Yellow. It is never quiet."],
      ],
    },
  ],
};

/** One episode to listen to, with its notes and its words, and the next ones below. */
@Component({
  selector: "app-audio-page",
  imports: [AudioPlayer, Button, Icon, Tabs, TabsContent, TabsList, TabsTrigger],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-180 flex-col gap-6 @container">
      <div class="flex flex-wrap items-center gap-4">
        <span
          aria-hidden="true"
          class="flex size-20 shrink-0 items-end rounded-lg bg-primary p-2.5 text-h5 leading-none font-semibold text-primary-fg"
          >{{ content.show[0] }}</span
        >
        <div class="min-w-0 flex-1 basis-45">
          <h2 class="text-h4 font-semibold">{{ content.show }}</h2>
          <p class="text-small text-fg-muted">{{ content.about }}</p>
        </div>
        <button liteButton [variant]="follows() ? 'secondary' : 'primary'" [aria-pressed]="follows()" (click)="follows.set(!follows())">
          {{ follows() ? content.following : content.follow }}
        </button>
      </div>
      @for (key of [episode().id]; track "" + key) {
        <div liteAudioPlayer [src]="content.src" [title]="episode().title" [artist]="episode().detail"></div>
      }
      <div liteTabs value="notes">
        <div liteTabsList [aria-label]="content.tabs">
          <button liteTabsTrigger value="notes">{{ content.notes }}</button>
          <button liteTabsTrigger value="words">{{ content.words }}</button>
        </div>
        <div liteTabsContent value="notes" class="flex flex-col gap-2 text-small">
          @for (note of episode().notes; track note) {
            <p>{{ note }}</p>
          }
        </div>
        <div liteTabsContent value="words">
          <dl class="flex flex-col gap-3 text-small">
            @for (item of episode().words; track item[1]) {
              @let name = item[0]; @let text = item[1];
              <div class="flex gap-3">
                <dt class="w-14 shrink-0 font-semibold">{{ name }}</dt>
                <dd>{{ text }}</dd>
              </div>
            }
          </dl>
        </div>
      </div>
      <section aria-labelledby="audio-page-more">
        <h3 id="audio-page-more" class="text-body font-semibold">{{ content.more }}</h3>
        <ul class="mt-2 divide-y divide-line rounded-lg border border-line bg-bg">
          @for (one of content.episodes.filter((one) => one.id !== episode().id); track one.id) {
            <li>
              <button
                type="button"
                (click)="open.set(one.id)"
                class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2"
              >
                <svg [liteIcon]="playStrokeIcon" class="size-5 shrink-0 text-fg-muted"></svg>
                <span class="sr-only">{{ content.play }}</span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-small font-medium">{{ one.title }}</span>
                  <span class="block text-caption text-fg-muted">{{ one.detail }}</span>
                </span>
                <span class="shrink-0 text-caption text-fg-muted">{{ one.length }}</span>
              </button>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class AudioPage {
  protected readonly open = signal(content.episodes[0].id);
  protected readonly follows = signal(false);
  protected readonly episode = computed(() => content.episodes.find((one) => one.id === this.open()) ?? content.episodes[0]);
  protected readonly content = content;
  protected readonly playStrokeIcon = playStrokeIcon;
}
