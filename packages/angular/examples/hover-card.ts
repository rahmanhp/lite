import { Component } from "@angular/core";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [HoverCard, HoverCardContent, HoverCardTrigger, Link, Portal],
  template: `
    <ng-container liteHoverCard>
      <a liteHoverCardTrigger liteLink href="/people/ayu">&#64;ayu</a>
      <div *litePortal liteHoverCardContent>…</div>
    </ng-container>
  `,
})
export class Example {}
