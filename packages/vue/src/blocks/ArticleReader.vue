<script setup lang="ts">
import { BookmarkStrokeIcon, ShareStrokeIcon } from "@liteds/icons-vue";
import { ref, useTemplateRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  topic: "Design",
  title: "Color is the last thing we choose",
  lead: "Why our screens start in gray, and what happens when the first color comes in.",
  author: "Nadia Lestari",
  initials: "NL",
  meta: "18 December 2026 · 4 min read",
  size: "Text size",
  sizes: { small: "Small", normal: "Normal", large: "Large" },
  save: "Save for later",
  share: "Share",
  sections: [
    {
      title: "Start with the order",
      text: [
        "Every screen answers one question first. In gray, you see right away which one that is, because nothing shouts louder than it should.",
        "If two things look equally important in gray, a color will not settle it. It only hides the problem for a week.",
      ],
    },
    {
      title: "Then add one color",
      text: [
        "The first color goes to the one thing people came to do. A button, a link, a line in a chart. Never all three at once.",
        "We count them. More than one filled button on a screen means that we have not decided yet.",
      ],
    },
    { quote: "A color that means everything means nothing." },
    {
      title: "Check it without color",
      text: [
        "Before we ship, we turn the color off again. Errors still say that they are errors, and the chart still names its lines.",
        "It takes a minute, and it helps everyone: people who see colors differently, people in the sun, and people who print the page.",
      ],
    },
    {
      title: "What changed for us",
      text: [
        "Reviews got shorter. We talk about what matters first, and the color talk at the end takes five minutes instead of an hour.",
        "Dark mode came almost for free, because the order never depended on a color.",
      ],
    },
  ],
};

const TEXT = { small: "text-small", normal: "text-body", large: "text-h6 font-regular" };

/** An article to read in peace: a line that shows how far you are, three text sizes and a way back up. */

// The example scrolls in its own box. Leave out `target` on a page of its own, and the page is measured instead.
const area = useTemplateRef<HTMLDivElement>("area");
const size = ref<keyof typeof TEXT>("normal");
const saved = ref(false);
</script>

<template>
  <div class="relative w-full overflow-hidden rounded-lg border border-line bg-bg @container">
    <div ref="area" :tabindex="0" role="region" :aria-label="content.title" class="h-140 overflow-y-auto focus-visible:-outline-offset-2">
      <ScrollProgress :target="area" />
      <article class="mx-auto flex max-w-160 flex-col gap-6 px-5 py-8">
        <header class="flex flex-col gap-3">
          <p class="text-small font-medium text-link">{{ content.topic }}</p>
          <h2 class="text-h3 font-semibold text-balance">{{ content.title }}</h2>
          <p class="text-body text-fg-muted">{{ content.lead }}</p>
          <div class="flex flex-wrap items-center gap-3 border-y border-line py-3">
            <Avatar aria-hidden="true" :size="40">
              <AvatarFallback>{{ content.initials }}</AvatarFallback>
            </Avatar>
            <div class="min-w-0 flex-1 basis-45">
              <p class="text-small font-medium">{{ content.author }}</p>
              <p class="text-caption text-fg-muted">{{ content.meta }}</p>
            </div>
            <ToggleGroup
              type="single"
              size="sm"
              :aria-label="content.size"
              :model-value="size"
              @update:model-value="$event && (size = $event as keyof typeof TEXT)"
            >
              <ToggleGroupItem v-for="[id, label] in Object.entries(content.sizes)" :key="id" :value="id" :aria-label="label">
                <span aria-hidden="true" :class="cn({ small: 'text-caption', normal: 'text-small', large: 'text-h6' }[id])">A</span>
              </ToggleGroupItem>
            </ToggleGroup>
            <div class="flex">
              <IconButton size="sm" :aria-label="content.save" :aria-pressed="saved" class="aria-pressed:text-link" @click="saved = !saved">
                <BookmarkStrokeIcon />
              </IconButton>
              <IconButton size="sm" :aria-label="content.share">
                <ShareStrokeIcon />
              </IconButton>
            </div>
          </div>
        </header>
        <template v-for="section in content.sections" :key="section.quote ? section.quote : section.title">
          <blockquote v-if="section.quote" class="border-l-2 border-primary pl-4 text-h5 font-medium">{{ section.quote }}</blockquote>
          <section v-else class="flex flex-col gap-3">
            <h3 class="text-h5 font-semibold">{{ section.title }}</h3>
            <p v-for="text in section.text" :key="text" :class="TEXT[size]">{{ text }}</p>
          </section>
        </template>
      </article>
    </div>
    <ScrollToTop :target="area" class="absolute right-4 bottom-4" />
  </div>
</template>
