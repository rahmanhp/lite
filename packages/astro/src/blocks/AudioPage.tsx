/** @jsxImportSource preact */
import { playStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { AudioPlayer } from "@/components/ui/audio-player/preact";
import { Button } from "@/components/ui/button/preact";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/preact";
import { createIcon } from "@/lib/icon";

const PlayStrokeIcon = createIcon(playStrokeIcon);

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
    { id: "14", title: "A slow morning", detail: "Episode 14 · 21 December", length: "10 min", notes: ["Why Dina starts every day without a screen, and what she draws instead.", "Her three tools: a pencil, a kitchen timer and a window."], words: [["Host", "What do you do first in the morning?"], ["Dina", "I make tea, and I look outside until it is cold enough to drink."]] },
    { id: "13", title: "Wood remembers", detail: "Episode 13 · 14 December", length: "12 min", notes: ["Bima on shelves, mistakes and measuring twice."], words: [["Host", "How did you begin?"], ["Bima", "With a chair that fell apart."]] },
    { id: "12", title: "One color a week", detail: "Episode 12 · 7 December", length: "9 min", notes: ["Nadia painted with one color at a time for a year."], words: [["Host", "Which one was the hardest?"], ["Nadia", "Yellow. It is never quiet."]] },
  ],
};
/** One episode to listen to, with its notes and its words, and the next ones below. */
export function AudioPage() {
  const [open, setOpen] = useState(content.episodes[0].id);
  const [follows, setFollows] = useState(false);
  const episode = content.episodes.find((one) => one.id === open) ?? content.episodes[0];
  return (
    <div className="flex w-full max-w-180 flex-col gap-6 @container">
      <div className="flex flex-wrap items-center gap-4">
        <span aria-hidden="true" className="flex size-20 shrink-0 items-end rounded-lg bg-primary p-2.5 text-h5 leading-none font-semibold text-primary-fg">
          {content.show[0]}
        </span>
        <div className="min-w-0 flex-1 basis-45">
          <h2 className="text-h4 font-semibold">{content.show}</h2>
          <p className="text-small text-fg-muted">{content.about}</p>
        </div>
        <Button variant={follows ? "secondary" : "primary"} aria-pressed={follows} onClick={() => setFollows(!follows)}>
          {follows ? content.following : content.follow}
        </Button>
      </div>
      <AudioPlayer key={episode.id} src={content.src} title={episode.title} artist={episode.detail} />
      <Tabs defaultValue="notes">
        <TabsList aria-label={content.tabs}>
          <TabsTrigger value="notes">{content.notes}</TabsTrigger>
          <TabsTrigger value="words">{content.words}</TabsTrigger>
        </TabsList>
        <TabsContent value="notes" className="flex flex-col gap-2 text-small">
          {episode.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </TabsContent>
        <TabsContent value="words">
          <dl className="flex flex-col gap-3 text-small">
            {episode.words.map(([name, text]) => (
              <div key={text} className="flex gap-3">
                <dt className="w-14 shrink-0 font-semibold">{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>
      </Tabs>
      <section aria-labelledby="audio-page-more">
        <h3 id="audio-page-more" className="text-body font-semibold">
          {content.more}
        </h3>
        <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-bg">
          {content.episodes
            .filter((one) => one.id !== episode.id)
            .map((one) => (
              <li key={one.id}>
                <button type="button" onClick={() => setOpen(one.id)} className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2">
                  <PlayStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-fg-muted" />
                  <span className="sr-only">{content.play} </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-medium">{one.title}</span>
                    <span className="block text-caption text-fg-muted">{one.detail}</span>
                  </span>
                  <span className="shrink-0 text-caption text-fg-muted">{one.length}</span>
                </button>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
