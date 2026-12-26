import { Component, input, linkedSignal, signal } from "@angular/core";
import { Attachment, type AttachmentStatus } from "@/components/ui/attachment";
import { chatDemo as c } from "@/content/chat-demo";

@Component({
  selector: "app-attachment-demo",
  imports: [Attachment],
  host: { class: "contents" },
  template: `
    @if (!!shown()) {
      <div
        liteAttachment
        [name]="c.files[file()].name"
        [size]="c.files[file()].size"
        [status]="statusNow()"
        [progress]="60"
        [onRemove]="() => shown.set(false)"
        [onRetry]="() => statusNow.set('uploading')"
      ></div>
    }
  `,
})
export class AttachmentDemo {
  readonly file = input<"brief" | "photo">("brief");
  readonly status = input<AttachmentStatus>("ready");
  protected readonly statusNow = linkedSignal<"error" | "uploading" | "ready">(() => this.status());
  protected readonly shown = signal(true);
  protected readonly c = c;
}
