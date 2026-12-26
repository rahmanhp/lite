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

<ToastProvider>
  <Toast open={open} onOpenChange={setOpen}>
    <ToastBody>
      <ToastTitle>Message archived</ToastTitle>
      <ToastDescription>You can find it in Archive.</ToastDescription>
    </ToastBody>
    <ToastAction>Undo</ToastAction>
    <ToastClose aria-label="Close" />
  </Toast>
  <ToastViewport />
</ToastProvider>
