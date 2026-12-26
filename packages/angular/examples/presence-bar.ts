import { Component } from "@angular/core";
import { PresenceBar } from "@/components/ui/presence-bar";

@Component({
  selector: "app-example",
  imports: [PresenceBar],
  template: ` <button litePresenceBar [people]="people" [following]="following()" [onFollow]="(id) => following.set(id)"></button> `,
})
export class Example {}
