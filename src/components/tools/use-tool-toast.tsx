"use client";

import { useState } from "react";
import { Toast, ToastBody, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";
import { tools } from "@/content/tools";

type Note = { id: number; title: string; text?: string };

/**
 * A success toast for tool actions that leave the screen unchanged (copy from a menu, download): `notify` shows it for
 * two seconds, `toast` is rendered once inside the tool.
 */
export function useToolToast() {
  const [note, setNote] = useState<Note | null>(null);
  const notify = (title: string, text?: string) => setNote((n) => ({ id: (n?.id ?? 0) + 1, title, text }));
  const toast = (
    <ToastProvider label={tools.toast.region} duration={2000}>
      {note && (
        <Toast key={note.id} tone="success" onOpenChange={(open) => !open && setNote(null)}>
          <ToastBody>
            <ToastTitle>{note.title}</ToastTitle>
            {note.text && <ToastDescription>{note.text}</ToastDescription>}
          </ToastBody>
        </Toast>
      )}
      <ToastViewport />
    </ToastProvider>
  );
  return { notify, toast };
}
