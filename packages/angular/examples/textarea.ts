import { Component } from "@angular/core";
import { Textarea } from "@/components/ui/textarea";

@Component({
  selector: "app-example",
  imports: [Textarea],
  template: ` <textarea liteTextarea id="message" [rows]="4"></textarea> `,
})
export class Example {}
