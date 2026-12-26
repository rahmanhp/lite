<script setup lang="ts">
import { ref } from "vue";
import { Button } from "@/components/ui/button";
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";

const { disabled = false } = defineProps<{
  disabled?: boolean;
}>();

const round = ref(0);
const paid = ref(false);

function onSwipeToConfirmConfirm() {
  new Promise<void>((resolve) => setTimeout(resolve, 1200)).then(() => (paid.value = true));
}

function onButtonClick() {
  round.value = round.value + 1;
  paid.value = false;
}
</script>

<template>
  <SwipeToConfirm v-if="disabled" :label="c.swipe.disabled" disabled @confirm="undefined" />
  <div v-else class="flex w-full flex-col items-center gap-4">
    <SwipeToConfirm :key="round" :label="c.swipe.label" @confirm="onSwipeToConfirmConfirm" />
    <Button variant="ghost" size="sm" :class="cn(!paid && 'invisible')" @click="onButtonClick">{{ c.again }}</Button>
  </div>
</template>
