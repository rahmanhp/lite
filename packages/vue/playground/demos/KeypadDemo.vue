<script setup lang="ts">
import { ref } from "vue";
import { Keypad } from "@/components/ui/keypad";
import { inputsDemo as c } from "@/content/inputs-demo";

/** A PIN that is checked after the last digit: a wrong one shakes and is emptied. */

const value = ref("");
const state = ref<"idle" | "wrong" | "right">("idle");

function onKeypadUpdateModelValue(next: string) {
  value.value = next;
  state.value = "idle";
}

function onKeypadComplete(pin: string) {
  if (pin === c.keypad.pin) return (state.value = "right");
  state.value = "wrong";
  setTimeout(() => {
    value.value = "";
    state.value = "idle";
  }, 1200);
}
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <p role="status" class="text-small text-fg-muted">
      {{ state === "wrong" ? c.keypad.wrong : state === "right" ? c.keypad.right : c.keypad.help }}
    </p>
    <Keypad
      :aria-label="c.keypad.label"
      :length="4"
      :model-value="value"
      :invalid="state === 'wrong'"
      @update:model-value="onKeypadUpdateModelValue"
      @complete="onKeypadComplete"
    />
  </div>
</template>
