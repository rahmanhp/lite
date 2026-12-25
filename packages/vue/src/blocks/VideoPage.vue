<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import type { Reaction } from "@/components/ui/reaction-bar";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { VideoPlayer } from "@/components/ui/video-player";

const raka = { id: "raka", name: "Raka Putra" };

/** Example content: replace it with your own. The files are a short sample that comes with Lite. */
const content = {
  src: "/demo/waves.mp4",
  captions: [{ src: "/demo/waves.vtt", language: "en", label: "English" }],
  title: "Slow colors",
  detail: "12,480 views · 18 December 2026",
  author: "Studio Kopi",
  initials: "SK",
  followers: "8,200 followers",
  follow: "Follow",
  following: "Following",
  about: "Three minutes of color to look at while you breathe. Made with paint, water and a lot of patience.",
  reply: "Write a comment",
  next: "Up next",
  list: [
    { title: "Ink in water", detail: "4 min", color: "bg-primary" },
    { title: "The making of", detail: "9 min", color: "bg-warning" },
    { title: "Paper folds", detail: "3 min", color: "bg-success" },
  ],
  comments: [
    {
      id: "1",
      author: { id: "nadia", name: "Nadia Lestari" },
      text: "I watch this before every meeting now.",
      time: "2 days ago",
      reactions: [{ emoji: "❤️", count: 6 }],
    },
    { id: "2", author: { id: "bima", name: "Bima Surya" }, text: "How did you get the blue to stay so clear?", time: "Yesterday" },
  ] as ThreadComment[],
};

/** A video with who made it, reactions and comments under it, and what to watch next beside it. */

const follows = ref(false);
const comments = shallowRef(content.comments);

function onCommentThreadReact(id: string, reactions: Reaction[]) {
  comments.value = comments.value.map((one) => (one.id === id ? { ...one, reactions } : one));
}

function onCommentThreadEdit(id: string, text: string) {
  comments.value = comments.value.map((one) => (one.id === id ? { ...one, text, edited: true } : one));
}
</script>

<template>
  <div class="w-full max-w-280 @container">
    <div class="grid gap-6 @md:grid-cols-[1fr_16rem]">
      <div class="flex min-w-0 flex-col gap-4">
        <VideoPlayer :src="content.src" :title="content.title" :captions="content.captions" />
        <div>
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.detail }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <Avatar aria-hidden="true" :size="40">
            <AvatarFallback>{{ content.initials }}</AvatarFallback>
          </Avatar>
          <div class="min-w-0 flex-1">
            <p class="truncate text-small font-semibold">{{ content.author }}</p>
            <p class="text-caption text-fg-muted">{{ content.followers }}</p>
          </div>
          <Button size="sm" :variant="follows ? 'secondary' : 'primary'" :aria-pressed="follows" @click="follows = !follows">
            {{ follows ? content.following : content.follow }}
          </Button>
        </div>
        <p class="text-small">{{ content.about }}</p>
        <ReactionBar
          :default-value="[
            { emoji: '👍', count: 840 },
            { emoji: '❤️', count: 312, mine: true },
          ]"
        />
        <CommentThread
          :comments="comments"
          :me="raka"
          :labels="{ placeholder: content.reply }"
          @reply="comments = [...comments, { id: `comment-${comments.length + 1}`, author: raka, text: $event, time: 'Now', mine: true }]"
          @react="onCommentThreadReact"
          @edit="onCommentThreadEdit"
          @delete="comments = comments.filter((one) => one.id !== $event)"
        />
      </div>
      <section aria-labelledby="video-page-next">
        <h3 id="video-page-next" class="text-body font-semibold">{{ content.next }}</h3>
        <ul class="mt-3 flex flex-col gap-3">
          <li v-for="video in content.list" :key="video.title">
            <a href="#" class="group flex items-center gap-3 rounded-md">
              <span aria-hidden="true" :class="`aspect-16/9 w-28 shrink-0 rounded-md opacity-80 ${video.color}`"></span>
              <span class="min-w-0">
                <span class="block text-small font-medium group-hover:underline">{{ video.title }}</span>
                <span class="block text-caption text-fg-muted">{{ video.detail }}</span>
              </span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
