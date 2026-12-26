<script setup lang="ts">
import { MagnifyingStrokeIcon, UsersStrokeIcon } from "@liteds/icons-vue";
import { ref } from "vue";
import { Button } from "@/components/ui/button";
import { Coachmark } from "@/components/ui/coachmark";
import { navigationDemo as c } from "@/content/navigation-demo";
import { Status, TOUR } from "./live-navigation";

const open = ref(false);
const done = ref(false);
const t = c.coachmark;

function onButtonClick() {
  done.value = false;
  open.value = true;
}
</script>

<template>
  <div class="flex w-full max-w-140 flex-col items-center gap-4">
    <div class="flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4">
      <div class="flex items-center justify-between gap-2">
        <p class="text-body font-medium text-fg">{{ t.title }}</p>
        <span class="flex gap-2">
          <Button id="tour-search" variant="secondary" size="sm" :aria-label="t.search">
            <MagnifyingStrokeIcon aria-hidden="true" />
          </Button>
          <Button id="tour-create" size="sm">{{ t.create }}</Button>
        </span>
      </div>
      <span aria-hidden="true" class="h-16 rounded-md bg-muted"></span>
      <Button id="tour-members" variant="secondary" size="sm" class="self-start">
        <UsersStrokeIcon aria-hidden="true" />{{ t.members }}</Button
      >
    </div>
    <Button variant="secondary" @click="onButtonClick">{{ t.start }}</Button>
    <Status>
      <template v-if="done">{{ t.done }}</template>
    </Status>
    <Coachmark v-model:open="open" @complete="done = true" :steps="t.steps.map((step, i) => ({ ...step, target: TOUR[i] }))" />
  </div>
</template>
