<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { UsageMeter } from "@/components/ui/usage-meter";
import { navigationDemo as c } from "@/content/navigation-demo";
import { gigabytes } from "./live-navigation";

const { kind = "states" } = defineProps<{
  kind?: "states" | "parts";
}>();

const u = c.usage;
</script>

<template>
  <UsageMeter v-if="kind === 'parts'" class="max-w-100" :label="u.storage" :used="48" :limit="100" :format="gigabytes" :parts="u.parts" />
  <div v-else class="flex w-full max-w-100 flex-col gap-8">
    <UsageMeter :label="u.messages" :used="1240" :limit="5000" :note="u.note" />
    <UsageMeter :label="u.storage" :used="88" :limit="100" :format="gigabytes" />
    <UsageMeter :label="u.seats" :used="5" :limit="5">
      <template #action>
        <Button size="sm" variant="secondary">{{ u.upgrade }}</Button>
      </template>
    </UsageMeter>
  </div>
</template>
