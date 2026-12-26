<script setup lang="ts">
import { BellStrokeIcon } from "@liteds/icons-vue";
import { ref, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/ui/countdown";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { MINUTE } from "./live-navigation";

/** A launch 12 days from now, or a code that runs out in a minute. The moment is set in the browser. */

const { code = false } = defineProps<{
  code?: boolean;
}>();

const to = ref<number | null>(null);
const ended = ref(false);
watchPostEffect((onCleanup) => {
  const frame = requestAnimationFrame(() => (to.value = Date.now() + (code ? MINUTE : 12 * 24 * 60 * MINUTE + 7 * 60 * MINUTE)));
  onCleanup(() => cancelAnimationFrame(frame));
});

function onButtonClick() {
  to.value = Date.now() + MINUTE;
  ended.value = false;
}
</script>

<template>
  <Countdown v-if="!code" :to="to ?? 0" :aria-label="c.countdown.launch" :class="cn(to === null && 'invisible')" />
  <div v-else class="flex flex-col items-center gap-3">
    <p class="text-small text-fg-muted">
      <template v-if="ended">{{ c.countdown.ended }}</template
      ><template v-else
        >{{ c.countdown.code }}
        <Countdown
          v-if="to !== null"
          :to="to"
          variant="inline"
          :units="['minutes', 'seconds']"
          @end="ended = true"
          class="font-medium text-fg"
        />
      </template>
    </p>
    <Button variant="secondary" size="sm" @click="onButtonClick"> <BellStrokeIcon aria-hidden="true" />{{ c.countdown.again }}</Button>
  </div>
</template>
