import { booleanAttribute, Component, input, signal } from "@angular/core";
import { WebPreview, type WebPreviewDevice } from "@/components/ui/web-preview";
import { agentDemo as c } from "@/content/agent-demo";

@Component({
  selector: "app-web-preview-demo",
  imports: [WebPreview],
  host: { class: "contents" },
  template: `
    <div class="h-90 w-full">
      <section
        liteWebPreview
        [(device)]="device"
        [title]="c.web.title"
        [html]="c.web.html"
        devices
        [address]="c.web.address"
        [status]="error() ? 'error' : 'ready'"
      ></section>
    </div>
  `,
})
export class WebPreviewDemo {
  readonly error = input(false, { transform: booleanAttribute });
  protected readonly device = signal<WebPreviewDevice>("desktop");
  protected readonly c = c;
}
