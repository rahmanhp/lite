import { booleanAttribute, Component, input, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-leaderboard-demo",
  imports: [Button, Leaderboard],
  host: { class: "contents" },
  template: `
    @if (bars()) {
      <ol liteLeaderboard [entries]="[...c.leaderboard.shops]" bars [unit]="c.leaderboard.unit" class="max-w-104"></ol>
    } @else {
      <div class="flex w-full max-w-104 flex-col items-center gap-4">
        <ol liteLeaderboard [entries]="entries()" [unit]="c.leaderboard.unit"></ol>
        <button
          liteButton
          variant="secondary"
          size="sm"
          (click)="entries.set(entries().map((entry) => (entry.you ? { ...entry, score: entry.score + 150 } : entry)))"
        >
          {{ c.leaderboard.add }}
        </button>
      </div>
    }
  `,
})
export class LeaderboardDemo {
  readonly bars = input(false, { transform: booleanAttribute });
  protected readonly entries = signal<LeaderboardEntry[]>([...c.leaderboard.entries]);
  protected readonly c = c;
}
