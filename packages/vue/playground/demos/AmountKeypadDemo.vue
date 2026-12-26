<script setup lang="ts">
import { ref } from "vue";
import { fill } from "@/components/ui/input-utils";
import { Keypad } from "@/components/ui/keypad";
import { inputsDemo as c } from "@/content/inputs-demo";

/** An amount typed with the keys, with its own display above them. */

const value = ref("");
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <output class="text-h2 text-fg tabular-nums">{{ fill(c.keypad.amount, { amount: value || "0" }) }}</output>
    <Keypad :aria-label="c.keypad.amountLabel" decimal :model-value="value" @update:model-value="$event.length <= 8 && (value = $event)" />
  </div>
</template>
