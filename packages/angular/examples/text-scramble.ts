import { Component } from "@angular/core";
import { TextScramble } from "@/components/ui/text-scramble";

@Component({
  selector: "app-example",
  imports: [TextScramble],
  template: ` <p liteTextScramble class="font-mono">Doors open at 9:00</p> `,
})
export class Example {}
