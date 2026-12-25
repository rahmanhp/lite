<script setup lang="ts">
import { type CSSProperties, type HTMLAttributes, useSlots, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { slotText } from "@/lib/slot-text";
import { type TextTag, useCalm, useInView } from "../effect-utils";

/** Text that shows up word by word. Screen readers get the whole text at once. */

const {
  style,
  class: className,
  as: Tag = "p",
  by = "view",
  stagger = 50,
  target,
} = defineProps<{
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  as?: TextTag;
  /** `view`: the words come up one by one, once. `scroll`: they get their color while people scroll. */
  by?: "view" | "scroll";
  /** Milliseconds between two words, for `view`. */
  stagger?: number;
  /** The area that scrolls, for `scroll`. Leave it out for the page. */
  target?: HTMLElement | null;
}>();
const slots = useSlots();

const root = useTemplateRef<HTMLElement>("root");
const calm = useCalm();
const seen = useInView(root);
const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);

watchPostEffect((onCleanup) => {
  const text = root.value;
  if (by !== "scroll" || !text) return;
  if (calm.value) {
    text.style.setProperty("--reveal", "1");
    return;
  }
  const area = target;
  const from: HTMLElement | Window = area ?? window;
  let frame = 0;
  const measure = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = text.getBoundingClientRect();
      const top = area?.getBoundingClientRect().top ?? 0;
      const height = area?.clientHeight ?? window.innerHeight;
      // From the moment the text is a little way in, until its end stands above the middle.
      const start = top + height * 0.85;
      const way = height * 0.4 + box.height;
      text.style.setProperty("--reveal", String(Math.max(0, Math.min(1, (start - box.top) / way))));
    });
  };
  measure();
  from.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  onCleanup(() => {
    cancelAnimationFrame(frame);
    from.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
  });
});
</script>

<template>
  <!-- Without JavaScript the text is simply there. -->
  <component
    :is="Tag"
    ref="root"
    data-slot="text-reveal"
    :data-shown="seen || undefined"
    :class="cn('text-fg', className)"
    :style="{ '--reveal': 1, ...style }"
  >
    <span class="sr-only">
      <slot />
    </span>
    <span aria-hidden="true">
      <span v-for="(word, i) in wordsOf(slotText(slots))" :key="i">
        <template v-if="i > 0">{{ " " }}</template>
        <!-- Starts at 0.6, so that the words that still wait pass AA contrast. -->
        <span
          v-if="by === 'scroll'"
          :style="{ opacity: `calc(0.6 + 0.4 * clamp(0, var(--reveal) * ${wordsOf(slotText(slots)).length} - ${i}, 1))` }"
        >
          {{ word }}
        </span>
        <span v-else class="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
          <span
            :class="
              cn(
                'inline-block transition-[translate] duration-(--duration-spring-gentle) ease-out [@media(scripting:none)]:translate-y-0 [@media(scripting:none)]:opacity-100',
                seen ? 'translate-y-0' : 'translate-y-full opacity-0',
              )
            "
            :style="{ transitionDelay: `${i * stagger}ms` }"
          >
            {{ word }}
          </span>
        </span>
      </span>
    </span>
  </component>
</template>
