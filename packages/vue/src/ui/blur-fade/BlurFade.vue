<script setup lang="ts">
import { type CSSProperties, type HTMLAttributes, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { useInView } from "../effect-utils";
import { FROM } from "./blur-fade";

/** Brings its content in once it is on the screen: from soft and see-through to sharp. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "style"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** Milliseconds to wait. Count up in a group: 0, 80, 160… */
  delay?: number;
  /** The way it moves while it comes in. */
  direction?: keyof typeof FROM;
  /** Comes in again every time it gets on the screen. */
  repeat?: boolean;
}
const { style, class: className, delay = 0, direction = "up", repeat = false } = defineProps<Props>();

const ref = useTemplateRef<HTMLDivElement>("ref");
const seen = useInView(ref, () => !repeat);
</script>

<template>
  <div
    ref="ref"
    data-slot="blur-fade"
    :data-shown="seen || undefined"
    :class="
      cn(
        'transition-[opacity,translate,filter] duration-(--duration-spring-gentle) ease-out',
        // Without JavaScript nothing would ever bring it in.
        '[@media(scripting:none)]:translate-none [@media(scripting:none)]:opacity-100 [@media(scripting:none)]:blur-none',
        // The keyboard can get here before the page has scrolled.
        'focus-within:translate-none focus-within:opacity-100 focus-within:blur-none',
        !seen && ['opacity-0 blur-[0.375rem]', FROM[direction]],
        className,
      )
    "
    :style="{ transitionDelay: seen ? `${delay}ms` : undefined, ...style }"
  >
    <slot />
  </div>
</template>
