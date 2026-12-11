"use client";

import { Toast, ToastAction, ToastBody, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";
import { blocks } from "@/content/blocks";

const t = blocks.toasts;

/** A confirmation, and one with Undo. They stay here for the example; in an app they leave after 5 seconds. */
export function Toasts() {
  return (
    <ToastProvider label={t.region} duration={Infinity}>
      <Toast tone="success" open>
        <ToastBody>
          <ToastTitle>{t.sent.title}</ToastTitle>
          <ToastDescription>{t.sent.text}</ToastDescription>
        </ToastBody>
        <ToastClose aria-label={t.close} />
      </Toast>
      <Toast open>
        <ToastBody>
          <ToastTitle>{t.archived.title}</ToastTitle>
          <ToastDescription>{t.archived.text}</ToastDescription>
        </ToastBody>
        <ToastAction altText={t.archived.undoAlt}>{t.archived.undo}</ToastAction>
        <ToastClose aria-label={t.close} />
      </Toast>
      <ToastViewport className="static w-full max-w-90 p-0" />
    </ToastProvider>
  );
}
