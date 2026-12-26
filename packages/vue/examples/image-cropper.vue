<script setup lang="ts">
import { shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { type CropArea, cropImage, ImageCropper } from "@/components/ui/image-cropper";

const area = shallowRef<CropArea>();

async function save() {
  if (area.value) upload(await cropImage(src, area.value, 512));
}
</script>

<template>
  <ImageCropper :src="src" round @crop-change="area = $event" />
  <Button @click="save">Use this photo</Button>
</template>
