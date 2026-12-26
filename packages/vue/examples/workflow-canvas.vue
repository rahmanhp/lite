<script setup lang="ts">
import { WorkflowCanvas } from "@/components/ui/workflow-canvas";
</script>

<template>
  <div class="h-90">
    <WorkflowCanvas
      v-model="step"
      :steps="[
        { id: 'form', title: 'New request', status: 'done' },
        { id: 'sort', title: 'Sort it', status: 'running' },
      ]"
      :links="[{ from: 'form', to: 'sort' }]"
    />
  </div>
</template>
