<script setup lang="ts">
/** One component on the preview page: a heading with an anchor and its examples. */

const { id, title } = defineProps<{
  id: string;
  title: string;
}>();
</script>

<template>
  <section :id="id" :aria-labelledby="`${id}-title`" class="flex scroll-mt-8 flex-col gap-6 border-t border-line pt-10">
    <h2 :id="`${id}-title`" class="text-h4">{{ title }}</h2>
    <slot />
  </section>
</template>
