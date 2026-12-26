import { Component, computed, signal } from "@angular/core";
import { globeSimpleStrokeIcon } from "@liteds/icons-angular";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Button } from "@/components/ui/button";
import { agentDemo as c } from "@/content/agent-demo";
import { Icon } from "@/lib/icon";

const { text, action } = c.artifact;

@Component({
  selector: "app-artifact-panel-demo",
  imports: [ArtifactPanel, Button, Icon],
  host: { class: "contents" },
  template: `
    <div class="h-90 w-full max-w-160">
      <section
        liteArtifactPanel
        [(version)]="version"
        [title]="c.artifact.title"
        [type]="c.artifact.type"
        [versions]="c.artifact.versions.length"
        [onDownload]="() => undefined"
        [code]="code()"
        [icon]="iconContent"
        [preview]="previewContent"
      >
        <ng-template #iconContent> <svg [liteIcon]="globeSimpleStrokeIcon"></svg> </ng-template
        ><ng-template #previewContent>
          <div class="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p class="text-h3 text-fg">{{ heading() }}</p>
            <p class="max-w-80 text-small text-fg-muted">{{ text }}</p>
            <button liteButton class="mt-2">{{ action }}</button>
          </div>
        </ng-template>
      </section>
    </div>
  `,
})
export class ArtifactPanelDemo {
  protected readonly version = signal(c.artifact.versions.length - 1);
  protected readonly heading = computed(() => c.artifact.versions[this.version()]);
  protected readonly code = computed(
    () => `<main>\n  <h1>${this.heading()}</h1>\n  <p>${text}</p>\n  <a href="/last">${action}</a>\n</main>`,
  );
  protected readonly c = c;
  protected readonly text = text;
  protected readonly action = action;
  protected readonly globeSimpleStrokeIcon = globeSimpleStrokeIcon;
}
