<script setup lang="ts">
import { CalendarStrokeIcon, ChatCircleStrokeIcon, FolderStrokeIcon, PersonStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-vue";
import { shallowRef, useTemplateRef } from "vue";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { effectsDemo as c } from "@/content/effects-demo";
import Knot from "./Knot.vue";

const { simple = false } = defineProps<{
  simple?: boolean;
}>();

const box = useTemplateRef<HTMLDivElement>("box");
const nodes = shallowRef<Record<string, HTMLElement>>({});
const at = (name: string) => (knot: unknown) => {
  const element = (knot as { $el: HTMLElement } | null)?.$el;
  if (element && nodes.value[name] !== element) nodes.value = { ...nodes.value, [name]: element };
};
const place = Object.fromEntries(["a", "b", "d", "hub", "you"].map((name) => [name, at(name)]));
const { sources, hub: name, target } = c.beam;
</script>

<template>
  <div v-if="simple" ref="box" class="relative flex w-full max-w-80 items-center justify-between py-6">
    <Knot :ref="place.hub" :label="name" large>
      <SparkleStrokeIcon class="text-link" />
    </Knot>
    <Knot :ref="place.you" :label="target">
      <PersonStrokeIcon />
    </Knot>
    <AnimatedBeam :container="box" :from="nodes.hub" :to="nodes.you" :curve="28" />
    <AnimatedBeam :container="box" :from="nodes.hub" :to="nodes.you" :curve="-28" reverse :delay="1" class="text-success" />
  </div>
  <div v-else ref="box" class="relative flex w-full max-w-120 items-center justify-between">
    <div class="flex flex-col gap-8">
      <Knot :ref="place.a" :label="sources[0]">
        <FolderStrokeIcon />
      </Knot>
      <Knot :ref="place.b" :label="sources[1]">
        <ChatCircleStrokeIcon />
      </Knot>
      <Knot :ref="place.d" :label="sources[2]">
        <CalendarStrokeIcon />
      </Knot>
    </div>
    <Knot :ref="place.hub" :label="name" large>
      <SparkleStrokeIcon class="text-link" />
    </Knot>
    <Knot :ref="place.you" :label="target">
      <PersonStrokeIcon />
    </Knot>
    <AnimatedBeam :container="box" :from="nodes.a" :to="nodes.hub" :curve="40" />
    <AnimatedBeam :container="box" :from="nodes.b" :to="nodes.hub" :delay="0.6" />
    <AnimatedBeam :container="box" :from="nodes.d" :to="nodes.hub" :curve="-40" :delay="1.2" />
    <AnimatedBeam :container="box" :from="nodes.hub" :to="nodes.you" :delay="0.9" />
  </div>
</template>
