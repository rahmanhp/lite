import { Component, signal } from "@angular/core";
import { checkCircleStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { range } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  title: "One service is slow",
  lead: "Everything else works as it should. Checked one minute ago.",
  follow: "Tell me when it is fixed",
  following: "We will tell you",
  states: { good: "Works", slow: "Slow", down: "Down" },
  days: "Last 30 days",
  today: "Today",
  uptime: (share: string) => `${share} up`,
  summary: (slow: number, down: number) => `${slow} slow days, ${down} days with an outage in the last 30 days`,
  /** The days that were not good, counted back from today (0). */
  services: [
    { name: "Website", state: "good", uptime: "100%", days: {} },
    { name: "Sign-in", state: "good", uptime: "99.98%", days: { 17: "slow" } },
    { name: "File uploads", state: "slow", uptime: "99.41%", days: { 0: "slow", 9: "down", 10: "slow" } },
    { name: "Email", state: "good", uptime: "99.95%", days: { 22: "slow" } },
  ] as { name: string; state: State; uptime: string; days: Record<number, State> }[],
  incident: "Uploads take longer than usual",
  now: "Being fixed",
  updates: [
    { time: "10:42", text: "We found the cause and are adding servers. Uploads are getting faster." },
    { time: "10:15", text: "Files over 50 MB can take several minutes. Nothing gets lost." },
    { time: "10:02", text: "We see slow uploads and are looking into it." },
  ],
};

type State = "good" | "slow" | "down";

const TONES = { good: "success", slow: "warning", down: "danger" } as const;

const BARS = { good: "bg-success", slow: "bg-warning", down: "bg-danger" };

/** Is it down, or is it me? The answer first, then the open problem with its updates, then every service. */
@Component({
  selector: "app-service-status",
  imports: [Badge, Button, Card, Icon, StatusIndicator],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-200 flex-col gap-4 @container">
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-warning-subtle p-5">
        <div class="min-w-0 flex-1 basis-65">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small">{{ content.lead }}</p>
        </div>
        <button liteButton variant="secondary" [aria-pressed]="follows()" (click)="follows.set(!follows())">
          @if (follows()) {
            <svg [liteIcon]="checkCircleStrokeIcon"></svg>
          }
          {{ follows() ? content.following : content.follow }}
        </button>
      </div>
      <div liteCard>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-body font-semibold">{{ content.incident }}</h3>
          <span liteBadge variant="warning">{{ content.now }}</span>
        </div>
        <ol class="flex flex-col gap-3 text-small">
          @for (update of content.updates; track update.time; let i = $index) {
            <li class="flex gap-3">
              <span class="w-10 shrink-0 text-fg-muted tabular-nums">{{ update.time }}</span>
              <span [class]="cn(i > 0 &amp;&amp; 'text-fg-muted')">{{ update.text }}</span>
            </li>
          }
        </ol>
      </div>
      <div liteCard class="gap-6">
        @for (service of content.services; track service.name) {
          <section [attr.aria-label]="service.name">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-small font-semibold">{{ service.name }}</h3>
              <span liteStatusIndicator size="sm" [tone]="TONES[service.state]" [pulse]="service.state !== 'good'">{{
                content.states[service.state]
              }}</span>
            </div>
            <div
              role="img"
              [attr.aria-label]="content.summary(count(service.days, 'slow'), count(service.days, 'down'))"
              class="mt-2 flex h-8 gap-0.5"
            >
              @for (_ of range(30); track $index; let i = $index) {
                <span [class]="cn('flex-1 rounded-sm', BARS[service.days[29 - i] ?? 'good'])"></span>
              }
            </div>
            <p class="mt-1.5 flex justify-between text-caption text-fg-muted">
              <span>{{ content.days }}</span>
              <span>{{ content.uptime(service.uptime) }}</span>
              <span>{{ content.today }}</span>
            </p>
          </section>
        }
      </div>
    </div>
  `,
})
export class ServiceStatus {
  protected readonly follows = signal(false);
  protected count(days: Record<number, State>, state: State) {
    return Object.values(days).filter((day) => day === state).length;
  }
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly cn = cn;
  protected readonly TONES = TONES;
  protected readonly Object = Object;
  protected readonly range = range;
  protected readonly BARS = BARS;
}
