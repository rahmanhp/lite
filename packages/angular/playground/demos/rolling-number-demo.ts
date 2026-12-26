import { Component, computed, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { RollingNumber } from "@/components/ui/rolling-number";
import { dataDemo as c } from "@/content/data-demo";
import { NUMBERS } from "./shared";

@Component({
  selector: "app-rolling-number-demo",
  imports: [Button, RollingNumber],
  host: { class: "contents" },
  template: `
    <div class="flex flex-col items-center gap-6">
      <dl class="flex flex-wrap justify-center gap-x-12 gap-y-6 text-left">
        @for (stat of stats(); track stat.label) {
          <div class="flex flex-col-reverse gap-1">
            <dt class="text-small text-fg-muted">{{ stat.label }}</dt>
            <dd class="text-h2 text-fg">
              <span liteRollingNumber [value]="stat.value" [format]="stat.format"></span>
            </dd>
          </div>
        }
      </dl>
      <button liteButton variant="secondary" size="sm" (click)="at.set(at() + 1)">{{ c.rolling.change }}</button>
    </div>
  `,
})
export class RollingNumberDemo {
  protected readonly at = signal(0);
  protected readonly now = computed(() => NUMBERS[this.at() % NUMBERS.length]);
  protected readonly stats = computed(() => [
    { label: c.rolling.visitors, value: this.now().visitors },
    {
      label: c.rolling.revenue,
      value: this.now().revenue,
      format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const,
    },
    { label: c.rolling.rate, value: this.now().rate, format: { style: "percent", minimumFractionDigits: 1 } as const },
  ]);
  protected readonly c = c;
}
