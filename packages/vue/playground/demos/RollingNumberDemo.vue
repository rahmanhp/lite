<script setup lang="ts">
import { computed, ref } from "vue";
import { Button } from "@/components/ui/button";
import { RollingNumber } from "@/components/ui/rolling-number";
import { dataDemo as c } from "@/content/data-demo";
import { NUMBERS } from "./view";

const at = ref(0);
const now = computed(() => NUMBERS[at.value % NUMBERS.length]);
const stats = computed(() => [
  { label: c.rolling.visitors, value: now.value.visitors },
  { label: c.rolling.revenue, value: now.value.revenue, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const },
  { label: c.rolling.rate, value: now.value.rate, format: { style: "percent", minimumFractionDigits: 1 } as const },
]);
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <dl class="flex flex-wrap justify-center gap-x-12 gap-y-6 text-left">
      <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse gap-1">
        <dt class="text-small text-fg-muted">{{ stat.label }}</dt>
        <dd class="text-h2 text-fg">
          <RollingNumber :value="stat.value" :format="stat.format" />
        </dd>
      </div>
    </dl>
    <Button variant="secondary" size="sm" @click="at = at + 1">{{ c.rolling.change }}</Button>
  </div>
</template>
