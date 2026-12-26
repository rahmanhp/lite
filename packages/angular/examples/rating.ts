import { Component } from "@angular/core";
import { Rating } from "@/components/ui/rating";

@Component({
  selector: "app-example",
  imports: [Rating],
  template: `
    <div liteRating [(value)]="score" aria-label="How was your meal?"></div>
    <div liteRating readOnly [value]="4.3" size="sm"></div>
  `,
})
export class Example {}
