<script setup lang="ts">
import { PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-vue";
import { computed, type CSSProperties, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { useCalm } from "../effect-utils";
import { LABELS } from "./marquee";

/**
 * A row that runs past without an end, such as logos or quotes. It stops under the mouse, while something in it has the
 * focus, and with its pause button. With reduced motion it stands still and scrolls by hand.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "style"> {
  class?: HTMLAttributes["class"];
  style?: CSSProperties;
  /** Seconds for one round. */
  duration?: number;
  /** Space between the items, as a CSS length. */
  gap?: string;
  /** Runs to the right, or down. */
  reverse?: boolean;
  /** Runs upwards instead of sideways. Give it a height. */
  vertical?: boolean;
  /** Fades the two ends out. */
  fade?: boolean;
  pauseOnHover?: boolean;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  style,
  duration = 40,
  gap = "1rem",
  reverse = false,
  vertical = false,
  fade = true,
  pauseOnHover = true,
  labels,
} = defineProps<Props>();

const paused = ref(false);
const calm = useCalm();
const l = computed(() => ({ ...LABELS, ...labels }));
const side = computed(() => (vertical ? "to bottom" : "to right"));
const run = computed(() =>
  cn(
    "flex shrink-0 items-stretch justify-around gap-(--marquee-gap)",
    vertical ? "min-h-full animate-marquee-y flex-col" : "min-w-full animate-marquee",
    reverse && "[animation-direction:reverse]",
    pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
    "group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none",
    paused.value && "[animation-play-state:paused]",
  ),
);
</script>

<template>
  <div
    data-slot="marquee"
    :data-paused="paused || undefined"
    :class="cn('group/marquee relative flex w-full min-w-0', vertical && 'h-full min-h-0', className)"
    :style="{ '--effect-duration': `${duration}s`, '--marquee-gap': gap, ...style }"
  >
    <!-- Without motion the row scrolls by hand, so the keyboard needs a way in too. -->
    <div
      :tabindex="calm ? 0 : undefined"
      :class="
        cn(
          'flex min-h-0 w-full min-w-0 gap-(--marquee-gap) overflow-hidden focus-visible:-outline-offset-2',
          vertical ? 'flex-col motion-reduce:overflow-y-auto' : 'motion-reduce:overflow-x-auto',
        )
      "
      :style="fade ? { maskImage: `linear-gradient(${side}, transparent, #000 12%, #000 88%, transparent)` } : undefined"
    >
      <div :class="run">
        <slot />
      </div>
      <!-- The same items again, so the row never shows its end. -->
      <div aria-hidden="true" inert :class="cn(run, 'motion-reduce:hidden')">
        <slot />
      </div>
    </div>
    <button
      type="button"
      :aria-label="paused ? l.play : l.pause"
      @click="paused = !paused"
      class="absolute right-2 bottom-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line bg-bg text-fg opacity-0 shadow-sm transition-opacity group-hover/marquee:opacity-100 hover:bg-muted focus-visible:opacity-100 motion-reduce:hidden pointer-coarse:opacity-100"
    >
      <PlaySolidIcon v-if="paused" aria-hidden="true" class="size-3.5" />
      <PauseSolidIcon v-else aria-hidden="true" class="size-3.5" />
    </button>
  </div>
</template>
