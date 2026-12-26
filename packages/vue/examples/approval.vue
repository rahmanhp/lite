<script setup lang="ts">
import { Approval } from "@/components/ui/approval";
</script>

<template>
  <Approval
    title="Send this email?"
    details="To the launch team, 6 people. You cannot take it back."
    :status="status"
    @allow="allow($event)"
    @deny="deny"
  />
</template>
