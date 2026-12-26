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

/** Example content: replace it with your own. */
const content = {
  close: "Close",
  sent: { title: "Invite sent", text: "Ana will get an email shortly." },
  archived: { title: "Message archived", text: "You can find it in Archive.", undo: "Undo", undoAlt: "Undo archiving the message" },
} as const;

/** A confirmation, and one with Undo. They stay here for the example; in an app they leave after 5 seconds. */
export function Toasts() {
  return (
    <ToastProvider duration={Infinity}>
      <Toast tone="success" open>
        <ToastBody>
          <ToastTitle>{content.sent.title}</ToastTitle>
          <ToastDescription>{content.sent.text}</ToastDescription>
        </ToastBody>
        <ToastClose aria-label={content.close} />
      </Toast>
      <Toast open>
        <ToastBody>
          <ToastTitle>{content.archived.title}</ToastTitle>
          <ToastDescription>{content.archived.text}</ToastDescription>
        </ToastBody>
        <ToastAction aria-label={content.archived.undoAlt}>{content.archived.undo}</ToastAction>
        <ToastClose aria-label={content.close} />
      </Toast>
      {/* In your app the viewport floats at the bottom of the screen: leave out `style`. */}
      <ToastViewport style={{ position: "relative", bottom: 0, paddingHorizontal: 0 }} />
    </ToastProvider>
  );
}
