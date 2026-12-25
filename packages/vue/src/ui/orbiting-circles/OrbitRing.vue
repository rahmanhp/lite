<script setup lang="ts">
import { type CSSProperties, type HTMLAttributes, useSlots } from "vue";
import { childrenOf } from "@/lib/children";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";

/** One orbit. Its children stand at the same distance from each other, stay upright and go round. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "style"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** From the middle to the ring, as a share of the width of the stage: up to 45. */
  radius?: number;
  /** Seconds for one round. */
  duration?: number;
  reverse?: boolean;
  /** Draws the ring. */
  line?: boolean;
}
const { style, class: className, radius = 40, duration = 24, reverse = false, line = true } = defineProps<Props>();
const slots = useSlots();

const turns = () => childrenOf(slots.default).map((item, i, all) => ({ item, from: `${Math.round((360 / all.length) * i)}deg` }));
</script>

<template>
  <ul
    data-slot="orbit-ring"
    :class="cn('absolute inset-0 flex list-none items-center justify-center', className)"
    :style="{ '--effect-duration': `${duration}s`, '--orbit-radius': `${radius}cqw`, ...style }"
  >
    <li
      v-if="line"
      aria-hidden="true"
      class="absolute rounded-full border border-line"
      :style="{ width: `${radius * 2}cqw`, height: `${radius * 2}cqw` }"
    ></li>
    <!-- The same place as the start of the animation, for reduced motion. -->
    <li
      v-for="({ item, from }, i) in turns()"
      :key="i"
      :class="cn('absolute animate-orbit', reverse && '[animation-direction:reverse]')"
      :style="{
        '--orbit-from': from,
        transform: `rotate(${from}) translateX(var(--orbit-radius)) rotate(-${from})`,
      }"
    >
      <RenderNode :node="item" />
    </li>
  </ul>
</template>
