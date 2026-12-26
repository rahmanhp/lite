import { Component, input } from "@angular/core";
import { Button } from "@/components/ui/button";
import { UsageMeter } from "@/components/ui/usage-meter";
import { navigationDemo as c } from "@/content/navigation-demo";
import { gigabytes } from "./shared";

const u = c.usage;

@Component({
  selector: "app-usage-meter-demo",
  imports: [Button, UsageMeter],
  host: { class: "contents" },
  template: `
    @if (kind() === "parts") {
      <div liteUsageMeter class="max-w-100" [label]="u.storage" [used]="48" [limit]="100" [format]="gigabytes" [parts]="u.parts"></div>
    } @else {
      <div class="flex w-full max-w-100 flex-col gap-8">
        <div liteUsageMeter [label]="u.messages" [used]="1240" [limit]="5000" [note]="u.note"></div>
        <div liteUsageMeter [label]="u.storage" [used]="88" [limit]="100" [format]="gigabytes"></div>
        <div liteUsageMeter [label]="u.seats" [used]="5" [limit]="5" [action]="actionContent">
          <ng-template #actionContent>
            <button liteButton size="sm" variant="secondary">{{ u.upgrade }}</button>
          </ng-template>
        </div>
      </div>
    }
  `,
})
export class UsageMeterDemo {
  readonly kind = input<"states" | "parts">("states");
  protected readonly u = u;
  protected readonly gigabytes = gigabytes;
}
