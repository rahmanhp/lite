"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

/** A working Dropdown Menu for docs previews (Elevation/md). Items are `[label, shortcut]` pairs from the MDX. */
export function MenuDemo({ label, items }: { label: string; items: [string, string?][] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">{label}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {items.map(([item, shortcut]) => (
          <DropdownMenuItem key={item}>
            {item}
            {shortcut && <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A button that shows a real Toast (Elevation/lg) with an action, for docs previews. */
export function ToastDemo({
  button,
  title,
  text,
  action,
  actionAlt,
  close,
}: {
  button: string;
  title: string;
  text: string;
  action: string;
  actionAlt: string;
  close: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {button}
      </Button>
      <Toast open={open} onOpenChange={setOpen}>
        <ToastBody>
          <ToastTitle>{title}</ToastTitle>
          <ToastDescription>{text}</ToastDescription>
        </ToastBody>
        <ToastAction altText={actionAlt}>{action}</ToastAction>
        <ToastClose aria-label={close} />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}
