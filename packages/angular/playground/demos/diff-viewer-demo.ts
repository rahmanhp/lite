import { booleanAttribute, Component, input, linkedSignal, signal } from "@angular/core";
import { DiffViewer } from "@/components/ui/diff-viewer";
import { agentDemo as c } from "@/content/agent-demo";

@Component({
  selector: "app-diff-viewer-demo",
  imports: [DiffViewer],
  host: { class: "contents" },
  template: `
    <figure
      liteDiffViewer
      switchable
      [(view)]="view"
      [name]="c.diff.name"
      [before]="c.diff.before"
      [after]="c.diff.after"
      [context]="1"
      [status]="split() ? undefined : status()"
      [onAccept]="() => status.set('accepted')"
      [onReject]="() => status.set('rejected')"
    ></figure>
  `,
})
export class DiffViewerDemo {
  readonly split = input(false, { transform: booleanAttribute });
  protected readonly view = linkedSignal<"unified" | "split">(() => (this.split() ? "split" : "unified"));
  protected readonly status = signal<"waiting" | "accepted" | "rejected">("waiting");
  protected readonly c = c;
}
