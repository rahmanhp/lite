<script setup lang="ts">
import { shallowRef } from "vue";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { VoiceOrb, type VoiceOrbStatus } from "@/components/ui/voice-orb";
import { agentDemo as c } from "@/content/agent-demo";
import { useSpeech } from "./live-agents";

const status = shallowRef<VoiceOrbStatus>("idle");
const level = useSpeech(() => status.value === "listening" || status.value === "speaking");
</script>

<template>
  <div class="flex flex-col items-center gap-8">
    <VoiceOrb :status="status" :level="level" show-label />
    <ToggleGroup
      type="single"
      :model-value="status"
      @update:model-value="$event && (status = $event as VoiceOrbStatus)"
      :aria-label="c.voice.pick"
      class="max-w-full"
    >
      <ToggleGroupItem
        v-for="name in Object.keys(c.voice.states) as VoiceOrbStatus[]"
        :key="name"
        :value="name"
        class="max-sm:px-2 max-sm:text-caption"
      >
        {{ c.voice.states[name] }}
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
</template>
