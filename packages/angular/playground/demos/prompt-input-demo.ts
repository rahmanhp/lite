import { booleanAttribute, Component, computed, input, linkedSignal, signal } from "@angular/core";
import { type AttachmentStatus } from "@/components/ui/attachment";
import { ModelPicker } from "@/components/ui/model-picker";
import { type PromptFile, PromptInput } from "@/components/ui/prompt-input";
import { chatDemo as c } from "@/content/chat-demo";

/** Prompt Input on its own. Send turns into Stop for a moment, then the field is empty again. */
@Component({
  selector: "app-prompt-input-demo",
  imports: [ModelPicker, PromptInput],
  host: { class: "contents" },
  template: `
    <form
      litePromptInput
      attachable
      [(value)]="valueNow"
      [(files)]="filesNow"
      [status]="writingNow() ? 'writing' : 'ready'"
      (send)="onPromptInputSend()"
      (stop)="writingNow.set(false)"
      [onVoice]="() => valueNow.set(c.prompt)"
      [labels]="placeholder() ? { placeholder: placeholder() } : undefined"
      [message]="uploading() ? c.uploadHint : undefined"
      class="max-w-120"
      [toolbar]="toolbarContent"
    >
      <ng-template #toolbarContent>
        <button liteModelPicker [(value)]="model" [models]="[...c.models]"></button>
      </ng-template>
    </form>
  `,
})
export class PromptInputDemo {
  readonly value = input("");
  readonly files = input<{ file: "brief" | "photo"; status?: AttachmentStatus }[]>([]);
  readonly writing = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string>();
  protected readonly valueNow = linkedSignal(() => this.value());
  protected readonly filesNow = linkedSignal<PromptFile[]>(() =>
    this.files().map(({ file, status }) => ({ ...c.files[file], status, progress: status === "uploading" ? 60 : undefined })),
  );
  protected readonly writingNow = linkedSignal(() => this.writing());
  protected readonly model = signal<string>(c.models[0].id);
  protected readonly uploading = computed(() => this.filesNow().some((file) => file.status === "uploading"));
  protected onPromptInputSend() {
    this.valueNow.set("");
    this.filesNow.set([]);
    this.writingNow.set(true);
  }
  protected readonly c = c;
}
