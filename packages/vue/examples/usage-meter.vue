<script setup lang="ts">
import { UsageMeter } from "@/components/ui/usage-meter";
</script>

<template>
  <UsageMeter label="Storage" :used="88" :limit="100" :format="(n) => `${n} GB`" note="Starts again on 1 January" />
</template>
