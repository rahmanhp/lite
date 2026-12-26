import { Component } from "@angular/core";
import { sunStrokeIcon } from "@liteds/icons-angular";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-example",
  imports: [BentoCard, BentoGrid, Icon],
  template: `
    <div liteBentoGrid>
      <article liteBentoCard [columns]="2" title="At home on every screen" description="From a phone to a wide display." href="/screens">
        <img [src]="src" alt="" class="size-full object-cover" />
      </article>
      <article liteBentoCard title="Light and dark" description="Both come from the same tokens." [icon]="iconContent">
        <ng-template #iconContent>
          <svg [liteIcon]="sunStrokeIcon"></svg>
        </ng-template>
      </article>
    </div>
  `,
})
export class Example {
  protected readonly sunStrokeIcon = sunStrokeIcon;
}
