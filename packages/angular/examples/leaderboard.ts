import { Component } from "@angular/core";
import { Leaderboard } from "@/components/ui/leaderboard";

@Component({
  selector: "app-example",
  imports: [Leaderboard],
  template: `
    <ol
      liteLeaderboard
      unit="pts"
      [entries]="[
        { id: 'ayu', name: 'Ayu Pratama', score: 1280, change: 2 },
        { id: 'dewi', name: 'Dewi Anggraini', score: 1045, change: 1, you: true },
      ]"
    ></ol>
  `,
})
export class Example {}
