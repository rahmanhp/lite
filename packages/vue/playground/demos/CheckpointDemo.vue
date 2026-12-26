<script setup lang="ts">
import { ref } from "vue";
import { Checkpoint } from "@/components/ui/checkpoint";
import { agentDemo as c } from "@/content/agent-demo";

const restored = ref(false);
</script>

<template>
  <Checkpoint
    :title="c.checkpoint.title"
    :details="c.checkpoint.details"
    :warning="c.checkpoint.warning"
    :restored="restored"
    @restore="restored = true"
    class="max-w-140"
  />
</template>
