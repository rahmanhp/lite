<script lang="ts">
  import { PlayStrokeIcon } from "@liteds/icons-svelte";
  import { AudioPlayer } from "@/components/ui/audio-player";
  import { Button } from "@/components/ui/button";
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  let open = $state(content.episodes[0].id);
  let follows = $state(false);
  const episode = $derived(content.episodes.find((one) => one.id === open) ?? content.episodes[0]);
</script>

<div class="flex w-full max-w-180 flex-col gap-6 @container">
  <div class="flex flex-wrap items-center gap-4">
    <span
      aria-hidden="true"
      class="flex size-20 shrink-0 items-end rounded-lg bg-primary p-2.5 text-h5 leading-none font-semibold text-primary-fg"
    >
      {content.show[0]}
    </span>
    <div class="min-w-0 flex-1 basis-45">
      <h2 class="text-h4 font-semibold">{content.show}</h2>
      <p class="text-small text-fg-muted">{content.about}</p>
    </div>
    <Button variant={follows ? "secondary" : "primary"} aria-pressed={follows} onclick={() => (follows = !follows)}>
      {follows ? content.following : content.follow}
    </Button>
  </div>
  {#key episode.id}
    <AudioPlayer src={content.src} title={episode.title} artist={episode.detail} />
  {/key}
  <Tabs defaultValue="notes">
    <TabsList aria-label={content.tabs}>
      <TabsTrigger value="notes">
        {content.notes}
      </TabsTrigger>
      <TabsTrigger value="words">
        {content.words}
      </TabsTrigger>
    </TabsList>
    <TabsContent value="notes" class="flex flex-col gap-2 text-small">
      {#each episode.notes as note (note)}
        <p>{note}</p>
      {/each}
    </TabsContent>
    <TabsContent value="words">
      <dl class="flex flex-col gap-3 text-small">
        {#each episode.words as [name, text] (text)}
          <div class="flex gap-3">
            <dt class="w-14 shrink-0 font-semibold">{name}</dt>
            <dd>{text}</dd>
          </div>
        {/each}
      </dl>
    </TabsContent>
  </Tabs>
  <section aria-labelledby="audio-page-more">
    <h3 id="audio-page-more" class="text-body font-semibold">{content.more}</h3>
    <ul class="mt-2 divide-y divide-line rounded-lg border border-line bg-bg">
      {#each content.episodes.filter((one) => one.id !== episode.id) as one (one.id)}
        <li>
          <button
            type="button"
            onclick={() => (open = one.id)}
            class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2"
          >
            <PlayStrokeIcon aria-hidden="true" class="size-5 shrink-0 text-fg-muted" />
            <span class="sr-only">{content.play}{" "}</span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-small font-medium">{one.title}</span>
              <span class="block text-caption text-fg-muted">{one.detail}</span>
            </span>
            <span class="shrink-0 text-caption text-fg-muted">{one.length}</span>
          </button>
        </li>
      {/each}
    </ul>
  </section>
</div>
