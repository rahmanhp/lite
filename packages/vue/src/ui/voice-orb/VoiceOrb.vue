<script setup lang="ts">
import { motion, MotionConfig, useReducedMotion, useSpring, useTransform } from "motion-v";
import { computed, type HTMLAttributes, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { useAudioLevel } from "../audio-level";
import { CLOUDS, LABELS, SIZES, TURN, type VoiceOrbStatus } from "./voice-orb";

/**
 * The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice
 * while it listens or speaks, and turns fast while it thinks. With reduced motion it stands still and only the words
 * change.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  status?: VoiceOrbStatus;
  /** 64, 128 or 192px. */
  size?: "sm" | "md" | "lg";
  /** The sound of the person or of the assistant. The orb swells with it. */
  stream?: MediaStream | null;
  /** The loudness from 0 to 1, when you measure it yourself. */
  level?: number;
  /** Writes the state under the orb. Screen readers always hear it. */
  showLabel?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, status = "idle", size = "md", stream, level = 0, showLabel = false, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const reduced = useReducedMotion();
const still = computed(() => reduced.value ?? false);
const loud = useSpring(0, { stiffness: 260, damping: 22 });
const active = computed(() => status === "listening" || status === "speaking");
useAudioLevel(
  () => (active.value && !still.value ? stream : null),
  (value) => loud.set(value),
);
watchPostEffect(() => {
  if (!stream) loud.set(active.value && !still.value ? level : 0);
});
const body = useTransform(loud, [0, 1], [1, 1.14]);
const halo = useTransform(loud, [0, 1], [1, 1.5]);
const glow = useTransform(loud, [0, 1], [0.12, 0.32]);
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div data-slot="voice-orb" :data-status="status" :class="cn('inline-flex flex-col items-center gap-5', className)" v-bind="$attrs">
      <span aria-hidden="true" :class="cn('relative m-[12%] flex shrink-0', SIZES[size])">
        <motion.span :style="{ scale: halo, opacity: glow }" class="absolute inset-0 rounded-full bg-primary" />
        <motion.span
          :animate="{ scale: still || active ? 1 : status === 'thinking' ? 0.92 : [1, 1.04, 1] }"
          :transition="
            status === 'idle' && !still
              ? { duration: 4, repeat: Infinity, ease: 'easeInOut' }
              : { type: 'spring', stiffness: 200, damping: 18 }
          "
          class="relative size-full"
        >
          <motion.span
            :style="{ scale: body }"
            class="relative block size-full overflow-hidden rounded-full bg-(--liteds-blue-500) shadow-lg"
          >
            <!-- A new speed starts a new turn from where the color is now. -->
            <motion.span
              v-for="[color, place, speed] in CLOUDS"
              :key="color"
              :animate="still ? undefined : { rotate: speed > 0 ? [null, 360] : [null, -360] }"
              :transition="{ duration: TURN[status] / Math.abs(speed), repeat: Infinity, ease: 'linear', repeatType: 'loop' }"
              class="absolute inset-0"
            >
              <span
                :class="
                  cn(
                    'absolute rounded-full opacity-90 blur-[0.75rem]',
                    size === 'lg' && 'blur-[1.25rem]',
                    size === 'sm' && 'blur-[0.375rem]',
                    color,
                    place,
                  )
                "
              ></span>
            </motion.span>
            <!-- Light from above, and a soft edge. -->
            <span
              class="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_22%,rgb(255_255_255/0.55),transparent_45%)] shadow-[inset_0_-0.5rem_1.25rem_rgb(255_255_255/0.25)]"
            ></span>
          </motion.span>
        </motion.span>
      </span>
      <span role="status" :class="cn('text-small font-medium text-fg-muted', !showLabel && 'sr-only')">{{ l[status] }}</span>
    </div>
  </MotionConfig>
</template>
