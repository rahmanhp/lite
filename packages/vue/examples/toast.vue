<script setup lang="ts">
import {
  Toast,
  ToastAction,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
</script>

<template>
  <ToastProvider label="Notifications">
    <Toast v-model:open="open">
      <ToastBody>
        <ToastTitle>Message archived</ToastTitle>
        <ToastDescription>You can find it in Archive.</ToastDescription>
      </ToastBody>
      <ToastAction alt-text="Undo archiving the message">Undo</ToastAction>
      <ToastClose aria-label="Close" />
    </Toast>
    <ToastViewport />
  </ToastProvider>
</template>
