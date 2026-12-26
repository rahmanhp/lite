<script setup lang="ts">
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import { picture } from "./live-effects";

/** A tiny shop page for the drawn devices. */

const { small = false, wide = false } = defineProps<{
  small?: boolean;
  wide?: boolean;
}>();

const { title, text, stats } = c.device;
</script>

<template>
  <div :class="cn('flex size-full flex-col gap-3 bg-bg text-left text-fg', small ? 'px-4 pt-12 pb-4' : 'p-[5%]')">
    <div>
      <p :class="small ? 'text-h5' : 'text-body font-semibold sm:text-h4'">{{ title }}</p>
      <p class="text-caption text-fg-muted">{{ text }}</p>
    </div>
    <component :is='picture(0, "min-h-0 w-full flex-1 rounded-lg")' />
    <dl :class="cn('grid-cols-3 gap-2', wide ? 'hidden sm:grid' : 'grid')">
      <div v-for="[label, value] in stats" :key="label" class="flex min-w-0 flex-col-reverse rounded-md bg-muted p-2">
        <dt class="truncate text-caption-sm text-fg-muted">{{ label }}</dt>
        <dd class="text-caption font-semibold">{{ value }}</dd>
      </div>
    </dl>
  </div>
</template>
