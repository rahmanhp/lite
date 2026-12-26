import { booleanAttribute, Component, input } from "@angular/core";
import { ImageCompare } from "@/components/ui/image-compare";
import { dataDemo as c } from "@/content/data-demo";
import { Valley } from "./valley";

@Component({
  selector: "app-image-compare-demo",
  imports: [ImageCompare, Valley],
  host: { class: "contents" },
  template: `
    <div
      liteImageCompare
      class="max-w-140"
      [tags]="!plain()"
      [defaultPosition]="plain() ? 25 : 50"
      [before]="beforeContent"
      [after]="afterContent"
    >
      <ng-template #beforeContent> <app-valley [label]="c.compare.before"></app-valley> </ng-template
      ><ng-template #afterContent>
        <app-valley night [label]="c.compare.after"></app-valley>
      </ng-template>
    </div>
  `,
})
export class ImageCompareDemo {
  readonly plain = input(false, { transform: booleanAttribute });
  protected readonly c = c;
}
