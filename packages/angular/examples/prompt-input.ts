import { Component } from "@angular/core";
import { ModelPicker } from "@/components/ui/model-picker";
import { PromptInput } from "@/components/ui/prompt-input";

@Component({
  selector: "app-example",
  imports: [ModelPicker, PromptInput],
  template: `
    <form
      litePromptInput
      attachable
      [(value)]="text"
      [(files)]="files"
      [status]="isWriting ? 'writing' : 'ready'"
      (send)="send($event)"
      (stop)="stop()"
      [toolbar]="toolbarContent"
    >
      <ng-template #toolbarContent>
        <button liteModelPicker [(value)]="model" [models]="models"></button>
      </ng-template>
    </form>
  `,
})
export class Example {}
