<script setup lang="ts">
import { MonitorStrokeIcon, MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "../icon-button";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import { LABELS, type Theme, useSystemDark } from "./theme-toggle";

/**
 * Switches between Light and Dark. The segmented one also has System, which follows the device. Use it with `useTheme`,
 * or with a theme you keep yourself.
 */

const {
  modelValue: value,
  variant = "button",
  showLabels = false,
  size = "md",
  labels,
  class: className,
} = defineProps<{
  modelValue: Theme;
  /** One button that switches between Light and Dark, or three choices next to each other. */
  variant?: "button" | "segmented";
  /** In the segmented one: the names next to the icons. */
  showLabels?: boolean;
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  "update:modelValue": [theme: Theme];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const systemDark = useSystemDark();
const options = [
  ["light", SunStrokeIcon],
  ["dark", MoonStrokeIcon],
  ["system", MonitorStrokeIcon],
] as const;
const dark = computed(() => (value === "system" ? systemDark.value : value === "dark"));
const icon = "col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-(--duration-spring-snappy) ease-spring-snappy";
const away = "scale-50 opacity-0";
</script>

<template>
  <ToggleGroup
    v-if="variant === 'segmented'"
    type="single"
    :size="size"
    :aria-label="l.theme"
    :model-value="value"
    @update:model-value="$event && emit('update:modelValue', $event as Theme)"
    :class="className"
  >
    <ToggleGroupItem v-for="[theme, Icon] in options" :key="theme" :value="theme" :aria-label="showLabels ? undefined : l[theme]">
      <component :is="Icon" aria-hidden="true" />
      <template v-if="showLabels">{{ l[theme] }}</template>
    </ToggleGroupItem>
  </ToggleGroup>
  <button
    v-else
    type="button"
    data-slot="theme-toggle"
    :aria-label="dark ? l.toLight : l.toDark"
    @click="emit('update:modelValue', dark ? 'light' : 'dark')"
    :class="cn(iconButtonVariants({ variant: 'ghost', size }), className)"
  >
    <span aria-hidden="true" class="grid">
      <SunStrokeIcon :class="cn(icon, !dark && `rotate-90 ${away}`)" />
      <MoonStrokeIcon :class="cn(icon, dark && `-rotate-90 ${away}`)" />
    </span>
  </button>
</template>
