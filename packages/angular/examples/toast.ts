import { Component } from "@angular/core";
import {
  ToastRoot,
  Toast,
  ToastBody,
  ToastViewport,
  ToastAction,
  ToastProvider,
  ToastTitle,
  ToastDescription,
  ToastClose,
} from "@/components/ui/toast";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Portal, Toast, ToastAction, ToastBody, ToastClose, ToastDescription, ToastProvider, ToastRoot, ToastTitle, ToastViewport],
  template: `
    <ng-container liteToastProvider label="Notifications">
      <ng-container liteToastRoot [(open)]="open">
        <li *litePortal liteToast>
          <div liteToastBody>
            <div liteToastTitle>Message archived</div>
            <div liteToastDescription>You can find it in Archive.</div>
          </div>
          <button liteToastAction altText="Undo archiving the message">Undo</button>
          <button liteToastClose aria-label="Close"></button>
        </li>
      </ng-container>
      <div liteToastViewport></div>
    </ng-container>
  `,
})
export class Example {}
