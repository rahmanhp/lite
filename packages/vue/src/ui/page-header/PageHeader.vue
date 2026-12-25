<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/**
 * The top of a page in an app: where you are, what this page is, and what you can do here. The actions go under the title
 * when there is no room beside it.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  title?: string;
  /** One or two sentences under the title. */
  description?: string;
  /** Above the title: a Breadcrumb or a PageHeaderBack. */
  nav?: string;
  /** Before the title: an Avatar or an icon, 40px. */
  media?: string;
  /** After the title: a Badge with the state of the page. */
  status?: string;
  /** Small facts in a row under the description: an owner, a date. */
  meta?: string;
  /** The buttons of the page, with the primary one last. */
  actions?: string;
  /** The heading level of the title. */
  as?: "h1" | "h2" | "h3";
}
const { class: className, title, description, nav, media, status, meta, actions, as: Heading = "h1" } = defineProps<Props>();
</script>

<template>
  <header
    data-slot="page-header"
    :class="cn('@container flex w-full flex-col gap-4 border-b border-line text-left', !$slots.default && 'pb-5', className)"
  >
    <slot name="nav">{{ nav }}</slot>
    <div class="flex flex-col gap-4 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
      <div class="flex min-w-0 items-start gap-3">
        <div v-if="media || $slots.media" class="shrink-0">
          <slot name="media">{{ media }}</slot>
        </div>
        <div class="flex min-w-0 flex-col gap-1.5">
          <div class="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1.5">
            <component :is="Heading" class="text-h3 text-balance wrap-anywhere text-fg">
              <slot name="title">{{ title }}</slot>
            </component>
            <slot name="status">{{ status }}</slot>
          </div>
          <p v-if="description || $slots.description" class="max-w-160 text-small text-fg-muted">
            <slot name="description">{{ description }}</slot>
          </p>
          <div
            v-if="meta || $slots.meta"
            class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-fg-muted [&_svg]:size-3.5"
          >
            <slot name="meta">{{ meta }}</slot>
          </div>
        </div>
      </div>
      <div v-if="actions || $slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
        <slot name="actions">{{ actions }}</slot>
      </div>
    </div>
    <div v-if="$slots.default" class="-mb-px min-w-0 overflow-x-auto">
      <slot />
    </div>
  </header>
</template>
