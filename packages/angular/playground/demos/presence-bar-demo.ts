import { Component, signal } from "@angular/core";
import { PresenceBar } from "@/components/ui/presence-bar";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-presence-bar-demo",
  imports: [PresenceBar],
  host: { class: "contents" },
  template: `
    <button
      litePresenceBar
      [people]="[...c.presence]"
      [max]="4"
      [following]="following()"
      [onFollow]="(event) => following.set(event)"
    ></button>
  `,
})
export class PresenceBarDemo {
  protected readonly following = signal<string | null>(null);
  protected readonly c = c;
}
