import { Component } from "@angular/core";
import { Avatar } from "@/components/ui/avatar";
import { TestimonialCard } from "@/components/ui/testimonial-card";

@Component({
  selector: "app-example",
  imports: [Avatar, TestimonialCard],
  template: `
    <figure liteTestimonialCard name="Ayu Pratama" [role]="'Designer, Studio Kita'" [rating]="5" [avatar]="avatar">
      We changed one color and every page followed.
    </figure>
    <ng-template #avatar><span liteAvatar>…</span></ng-template>
  `,
})
export class Example {}
