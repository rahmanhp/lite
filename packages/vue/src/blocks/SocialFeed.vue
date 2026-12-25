<script setup lang="ts">
import { BookmarkStrokeIcon, ChatCircleStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Carousel } from "@/components/ui/carousel";
import { IconButton } from "@/components/ui/icon-button";
import { type Reaction, ReactionBar } from "@/components/ui/reaction-bar";
import { Textarea } from "@/components/ui/textarea";

/** Stand-ins for real photos, drawn as SVG so the example needs no files. */
const picture = (sky: string, sun: string, hills: [string, string]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 400 225"><path fill="${sky}" d="M0 0h400v225H0z"/><circle cx="290" cy="80" r="30" fill="${sun}"/><path fill="${hills[0]}" d="M0 160Q100 90 210 150T400 120V225H0Z"/><path fill="${hills[1]}" d="M0 200Q120 140 230 185T400 165V225H0Z"/></svg>`,
  )}`;

type Post = {
  id: string;
  name: string;
  initials: string;
  detail: string;
  text: string;
  photos?: { src: string; alt: string }[];
  reactions: Reaction[];
  comments: number;
};

/** Example content: replace it with your own. */
const content = {
  title: "Home",
  you: { name: "Raka Putra", initials: "RP" },
  field: "Write a post",
  placeholder: "What did you make today?",
  post: "Post",
  now: "Now",
  photos: "Photos",
  save: (name: string) => `Save the post of ${name}`,
  comments: (count: number) => (count === 1 ? "1 comment" : `${count} comments`),
  posts: [
    {
      id: "hike",
      name: "Nadia Lestari",
      initials: "NL",
      detail: "Bandung · 2 hours ago",
      text: "Up at four for this. Worth every step.",
      photos: [
        { src: picture("#fbcba3", "#fff4f2", ["#ff9e93", "#660005"]), alt: "Red hills at sunrise" },
        { src: picture("#dfeaff", "#fff5ec", ["#6c9aff", "#0833af"]), alt: "Blue hills an hour later" },
      ],
      reactions: [
        { emoji: "❤️", count: 24, mine: true },
        { emoji: "🎉", count: 5 },
      ],
      comments: 8,
    },
    {
      id: "shelf",
      name: "Bima Surya",
      initials: "BS",
      detail: "Jakarta · Yesterday",
      text: "My first shelf is on the wall, and it is almost straight. Any tips for the next one?",
      reactions: [{ emoji: "👍", count: 11 }],
      comments: 14,
    },
  ] as Post[],
};

/** Posts from people you follow, with photos to swipe and reactions. A new post lands on top right away. */

const posts = shallowRef(content.posts);
const draft = ref("");
const saved = shallowRef<string[]>([]);

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  if (!draft.value.trim()) return;
  posts.value = [
    { id: `post-${posts.value.length}`, ...content.you, detail: content.now, text: draft.value.trim(), reactions: [], comments: 0 },
    ...posts.value,
  ];
  draft.value = "";
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-140 flex-col gap-4">
    <h2 class="sr-only">{{ content.title }}</h2>
    <Card class="gap-3 p-4">
      <form class="flex gap-3" @submit="onFormSubmit">
        <Avatar aria-hidden="true" :size="40">
          <AvatarFallback>{{ content.you.initials }}</AvatarFallback>
        </Avatar>
        <div class="flex min-w-0 flex-1 flex-col items-end gap-2">
          <Textarea v-model="draft" :aria-label="content.field" :placeholder="content.placeholder" :rows="2" />
          <Button type="submit" size="sm" :disabled="!draft.trim()">{{ content.post }}</Button>
        </div>
      </form>
    </Card>
    <article
      v-for="post in posts"
      :key="post.id"
      :aria-labelledby="`${post.id}-name`"
      class="flex flex-col gap-3 rounded-lg border border-line bg-bg p-4"
    >
      <header class="flex items-center gap-3">
        <Avatar aria-hidden="true" :size="40">
          <AvatarFallback>{{ post.initials }}</AvatarFallback>
        </Avatar>
        <div class="min-w-0 flex-1">
          <h3 :id="`${post.id}-name`" class="truncate text-small font-semibold">{{ post.name }}</h3>
          <p class="text-caption text-fg-muted">{{ post.detail }}</p>
        </div>
        <IconButton
          size="sm"
          :aria-label="content.save(post.name)"
          :aria-pressed="saved.includes(post.id)"
          class="aria-pressed:text-link"
          @click="saved = saved.includes(post.id) ? saved.filter((id) => id !== post.id) : [...saved, post.id]"
        >
          <BookmarkStrokeIcon />
        </IconButton>
      </header>
      <p class="text-body wrap-anywhere">{{ post.text }}</p>
      <Carousel v-if="post.photos" :aria-label="content.photos">
        <img
          v-for="photo in post.photos"
          :key="photo.alt"
          :src="photo.src"
          :alt="photo.alt"
          class="aspect-16/9 w-full rounded-md object-cover"
        />
      </Carousel>
      <footer class="flex flex-wrap items-center justify-between gap-2">
        <ReactionBar :default-value="post.reactions" />
        <Button size="sm" variant="ghost"> <ChatCircleStrokeIcon aria-hidden="true" />{{ content.comments(post.comments) }}</Button>
      </footer>
    </article>
  </div>
</template>
