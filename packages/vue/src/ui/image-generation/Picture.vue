<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import type { GeneratedImage } from "./image-generation";

const { image, waiting } = defineProps<{
  image: GeneratedImage;
  waiting: boolean;
}>();

const loaded = ref<string>();
const picture = useTemplateRef<HTMLImageElement>("picture");
// An image from the cache is complete before Vue listens.
onMounted(() => {
  if (picture.value?.complete && picture.value.naturalWidth > 0) loaded.value = image.src;
});
const left = computed(() => (waiting ? 1 - (image.progress ?? 0) / 100 : 0));
</script>

<template>
  <img
    v-if="image.src"
    ref="picture"
    :src="image.src"
    :alt="waiting ? '' : image.alt"
    @load="loaded = image.src"
    :style="{ filter: `blur(${(left * 1.5).toFixed(2)}rem)`, transform: `scale(${(1 + left * 0.15).toFixed(3)})` }"
    :class="
      cn(
        'absolute inset-0 size-full object-cover transition-[filter,transform,opacity] duration-(--duration-slowest)',
        loaded !== image.src && 'opacity-0',
      )
    "
  />
</template>
