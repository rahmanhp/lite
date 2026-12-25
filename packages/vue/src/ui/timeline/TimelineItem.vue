<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { isFilled } from "@/lib/children";
import { cn } from "@/lib/cn";
import { type DataTone, toneSoft } from "../data-utils";

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  title?: string;
  /** When it happened, as people read it: "9:41 AM", "12 Dec". */
  time?: string;
  /** The same moment for machines, such as "2026-12-12". */
  dateTime?: string;
  /** An icon in a 32px circle. Without one, the item gets a dot. */
  icon?: string;
  tone?: DataTone;
  /** `current` is where things are now, `upcoming` has not happened: its line is dashed. */
  state?: "done" | "current" | "upcoming";
}
const { class: className, title, time, dateTime, icon, tone = "neutral", state = "done" } = defineProps<Props>();
</script>

<template>
  <li
    data-slot="timeline-item"
    :data-state="state"
    :aria-current="state === 'current' ? 'step' : undefined"
    :class="cn('group/item flex gap-3', className)"
  >
    <span
      v-if="time"
      aria-hidden="true"
      class="hidden w-24 shrink-0 pt-1.5 text-right @min-[30rem]:group-data-[layout=split]/timeline:block"
    >
      <time v-if="time" :datetime="dateTime" class="text-caption text-fg-muted">{{ time }}</time>
    </span>
    <span aria-hidden="true" class="flex w-8 shrink-0 flex-col items-center">
      <span class="flex size-8 shrink-0 items-center justify-center">
        <span
          v-if="icon || $slots.icon"
          :class="
            cn(
              'flex size-8 items-center justify-center rounded-full [&_svg]:size-4',
              state === 'upcoming' ? 'border border-dashed border-line-strong text-fg-muted' : toneSoft[tone],
            )
          "
        >
          <slot name="icon">{{ icon }}</slot>
        </span>
        <span
          v-else
          :class="
            cn(
              'size-2.5 rounded-full',
              state === 'done' && 'bg-fg-muted',
              state === 'current' && 'bg-primary ring-4 ring-primary-subtle',
              state === 'upcoming' && 'border-[1.5px] border-line-strong bg-bg',
            )
          "
        ></span>
      </span>
      <span
        :class="
          cn(
            'my-1 min-h-2 flex-1 border-l group-last/item:hidden',
            state === 'done' ? 'border-line-strong' : 'border-dashed border-line-strong',
          )
        "
      ></span>
    </span>
    <div class="flex min-w-0 flex-1 flex-col gap-1 pt-1.5 pb-6 group-last/item:pb-0">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span :class="cn('min-w-0 text-small font-medium', state === 'upcoming' ? 'text-fg-muted' : 'text-fg')">
          <slot name="title">{{ title }}</slot>
        </span>
        <span v-if="time" class="@min-[30rem]:group-data-[layout=split]/timeline:sr-only">
          <time v-if="time" :datetime="dateTime" class="text-caption text-fg-muted">{{ time }}</time>
        </span>
      </div>
      <div v-if="isFilled($slots.default)" class="text-small text-fg-muted">
        <slot />
      </div>
    </div>
  </li>
</template>
