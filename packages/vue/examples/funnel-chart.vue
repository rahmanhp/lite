<script setup lang="ts">
import { FunnelChart } from "@/components/ui/funnel-chart";
</script>

<template>
  <FunnelChart
    title="Checkout"
    :data="[
      { label: 'Cart', value: 4200 },
      { label: 'Payment', value: 2310 },
      { label: 'Order', value: 1890 },
    ]"
  />
</template>
