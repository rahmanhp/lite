<script setup lang="ts">
import { computed, ref, shallowRef, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { type CropArea, cropImage, ImageCropper } from "@/components/ui/image-cropper";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";

const { cover = false } = defineProps<{
  cover?: boolean;
}>();

const area = shallowRef<CropArea>();
const result = ref("");
watchPostEffect(() => {
  () => URL.revokeObjectURL(result.value);
});
const picture = computed(() => agentDemo.images.items[cover ? 2 : 0]);

function onButtonClick() {
  area.value && void cropImage(picture.value.src, area.value, 320).then((blob) => (result.value = URL.createObjectURL(blob)));
}
</script>

<template>
  <div class="flex w-full max-w-120 flex-col items-center gap-4">
    <ImageCropper :src="picture.src" :aspect="cover ? 16 / 9 : 1" :round="!cover" @crop-change="area = $event" />
    <div class="flex min-h-16 items-center gap-4">
      <Button @click="onButtonClick">{{ c.cropper.save }}</Button>
      <img
        v-if="result"
        :src="result"
        :alt="c.cropper.cropped"
        :class="cn('h-16 animate-spring-in', cover ? 'rounded-md' : 'rounded-full')"
      />
    </div>
  </div>
</template>
