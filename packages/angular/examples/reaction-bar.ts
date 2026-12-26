import { Component } from "@angular/core";
import { ReactionBar } from "@/components/ui/reaction-bar";

@Component({
  selector: "app-example",
  imports: [ReactionBar],
  template: ` <div liteReactionBar [(value)]="reactions"></div> `,
})
export class Example {}
