<script setup lang="ts">
import {
  CodeStrokeIcon,
  CommandStrokeIcon,
  ImageStrokeIcon,
  LightningStrokeIcon,
  StarStrokeIcon,
  SwatchesStrokeIcon,
  TextAaStrokeIcon,
} from "@liteds/icons-vue";
import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
import { effectsDemo as c } from "@/content/effects-demo";
import { Planet } from "./live-effects";

const { inner, outer, label } = c.orbit;
</script>

<template>
  <OrbitingCircles role="group" :aria-label="label" class="max-w-80">
    <template #center>
      <span class="flex size-16 items-center justify-center rounded-xl bg-primary text-primary-fg shadow-md">
        <CommandStrokeIcon aria-hidden="true" class="size-8" />
      </span>
    </template>
    <OrbitRing :radius="24" :duration="16">
      <Planet :label="inner[0]">
        <SwatchesStrokeIcon />
      </Planet>
      <Planet :label="inner[1]">
        <TextAaStrokeIcon />
      </Planet>
    </OrbitRing>
    <OrbitRing :radius="42" :duration="30" reverse>
      <Planet :label="outer[0]">
        <CodeStrokeIcon />
      </Planet>
      <Planet :label="outer[1]">
        <ImageStrokeIcon />
      </Planet>
      <Planet :label="outer[2]">
        <StarStrokeIcon />
      </Planet>
      <Planet :label="outer[3]">
        <LightningStrokeIcon />
      </Planet>
    </OrbitRing>
  </OrbitingCircles>
</template>
