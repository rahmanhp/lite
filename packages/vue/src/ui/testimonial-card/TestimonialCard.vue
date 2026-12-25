<script setup lang="ts">
import { StarSolidIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { LABELS } from "./testimonial-card";

/** What somebody said about a product, with their name, picture and job. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "role"> {
  class?: HTMLAttributes["class"];
  /** Their job and company. */
  role?: string;
  name: string;
  /** An Avatar. */
  avatar?: string;
  /** The logo of the company. */
  logo?: string;
  /** Stars, from 1 to 5. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Large words without a box, for one quote on its own. */
  size?: "md" | "lg";
  labels?: Partial<typeof LABELS>;
}
const { class: className, role, name, avatar, logo, rating, size = "md", labels } = defineProps<Props>();

const large = computed(() => size === "lg");
</script>

<template>
  <figure
    data-slot="testimonial-card"
    :class="
      cn(
        'flex w-full flex-col text-fg',
        large ? 'max-w-180 items-center gap-8 text-center' : 'max-w-96 gap-5 rounded-lg border border-line bg-bg p-5 text-left',
        className,
      )
    "
  >
    <slot name="logo">{{ logo }}</slot>
    <div
      v-if="rating"
      role="img"
      :aria-label="(labels?.rating ?? LABELS.rating).replace('{count}', String(rating))"
      class="flex gap-0.5 text-warning"
    >
      <StarSolidIcon
        v-for="star in [1, 2, 3, 4, 5]"
        :key="star"
        aria-hidden="true"
        :class="cn('size-4', star > rating && 'text-line-strong')"
      />
    </div>
    <blockquote :class="cn('text-pretty', large ? 'text-h3' : 'text-body')">
      <slot />
    </blockquote>
    <figcaption :class="cn('flex items-center gap-3 text-left', !large && 'mt-auto')">
      <slot name="avatar">{{ avatar }}</slot>
      <span class="flex min-w-0 flex-col">
        <span class="text-small font-medium">{{ name }}</span>
        <span v-if="role || $slots.role" class="text-caption text-fg-muted">
          <slot name="role">{{ role }}</slot>
        </span>
      </span>
    </figcaption>
  </figure>
</template>
