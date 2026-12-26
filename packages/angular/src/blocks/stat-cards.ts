import { Component } from "@angular/core";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  label: "Key numbers",
  items: [
    { label: "Visitors", value: "24,580", change: "+12.4%", up: true },
    { label: "Sign-ups", value: "1,204", change: "+8.1%", up: true },
    { label: "Conversion", value: "4.9%", change: "−0.6%", up: false },
    { label: "Revenue", value: "$18,240", change: "+21.0%", up: true },
  ],
} as const;

@Component({
  selector: "app-stat-cards",
  imports: [Badge, Card],
  host: { class: "contents" },
  template: `
    <section [attr.aria-label]="content.label" class="w-full @container">
      <dl class="grid gap-4 grid-cols-2 @sm:grid-cols-4">
        @for (item of content.items; track item.label) {
          <div liteCard class="gap-2">
            <dt class="text-small text-fg-muted">{{ item.label }}</dt>
            <dd class="flex flex-col items-start gap-2">
              <span class="text-h3 font-semibold">{{ item.value }}</span>
              <span liteBadge [variant]="item.up ? 'success' : 'danger'">{{ item.change }}</span>
            </dd>
          </div>
        }
      </dl>
    </section>
  `,
})
export class StatCards {
  protected readonly content = content;
}
