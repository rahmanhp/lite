import { Component } from "@angular/core";
import {
  Toast,
  ToastAction,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  region: "Notifications",
  close: "Close",
  sent: { title: "Invite sent", text: "Ana will get an email shortly." },
  archived: { title: "Message archived", text: "You can find it in Archive.", undo: "Undo", undoAlt: "Undo archiving the message" },
} as const;

@Component({
  selector: "app-toasts",
  imports: [Portal, ToastProvider, ToastRoot, Toast, ToastAction, ToastBody, ToastClose, ToastDescription, ToastTitle, ToastViewport],
  host: { class: "contents" },
  template: `
    <ng-container liteToastProvider [label]="content.region" [duration]="Infinity">
      <ng-container liteToastRoot [open]="true"
        ><li *litePortal liteToast tone="success">
          <div liteToastBody>
            <div liteToastTitle>{{ content.sent.title }}</div>
            <div liteToastDescription>{{ content.sent.text }}</div>
          </div>
          <button liteToastClose [aria-label]="content.close"></button></li
      ></ng-container>
      <ng-container liteToastRoot [open]="true"
        ><li *litePortal liteToast>
          <div liteToastBody>
            <div liteToastTitle>{{ content.archived.title }}</div>
            <div liteToastDescription>{{ content.archived.text }}</div>
          </div>
          <button liteToastAction [altText]="content.archived.undoAlt">{{ content.archived.undo }}</button>
          <button liteToastClose [aria-label]="content.close"></button></li
      ></ng-container>
      <div liteToastViewport class="static w-full max-w-90 p-0"></div>
    </ng-container>
  `,
})
export class Toasts {
  protected readonly content = content;
  protected readonly Infinity = Infinity;
}
