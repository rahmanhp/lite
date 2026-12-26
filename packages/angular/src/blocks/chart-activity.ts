import { Component } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";

/** Example content: replace it with your own. */
const content = {
  chart: "Visitors",
  series: "This year",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  activityTitle: "Recent activity",
  activity: [
    { initials: "AP", text: "Ana published Button", time: "2 min ago" },
    { initials: "RH", text: "Rahman updated tokens", time: "1 h ago" },
    { initials: "DK", text: "Dina joined the team", time: "Yesterday" },
  ],
} as const;

const VISITORS = [42, 58, 51, 74, 66, 88];

@Component({
  selector: "app-chart-activity",
  imports: [Avatar, AvatarFallback, Card, CardTitle, Chart],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div class="grid gap-4 @sm:grid-cols-[3fr_2fr]">
        <div liteCard>
          <figure
            liteChart
            [title]="content.chart"
            [series]="content.series"
            [data]="content.months.map((label, i) => ({ label: label, value: VISITORS[i] }))"
          ></figure>
        </div>
        <div liteCard>
          <h3 liteCardTitle>{{ content.activityTitle }}</h3>
          <ul class="flex flex-col gap-4">
            @for (item of content.activity; track item.text) {
              <li class="flex items-center gap-3">
                <span liteAvatar [size]="32">
                  <span liteAvatarFallback>{{ item.initials }}</span>
                </span>
                <div>
                  <p class="text-small font-medium">{{ item.text }}</p>
                  <p class="text-caption text-fg-muted">{{ item.time }}</p>
                </div>
              </li>
            }
          </ul>
        </div>
      </div>
    </div>
  `,
})
export class ChartActivity {
  protected readonly content = content;
  protected readonly VISITORS = VISITORS;
}
