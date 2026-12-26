<script lang="ts">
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

<ToastProvider label="Notifications">
  <Toast bind:open>
    <ToastBody>
      <ToastTitle>Message archived</ToastTitle>
      <ToastDescription>You can find it in Archive.</ToastDescription>
    </ToastBody>
    <ToastAction altText="Undo archiving the message">Undo</ToastAction>
    <ToastClose aria-label="Close" />
  </Toast>
  <ToastViewport />
</ToastProvider>
