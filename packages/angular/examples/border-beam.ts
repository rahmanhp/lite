import { Component } from "@angular/core";
import { BorderBeam } from "@/components/ui/border-beam";
import { Card } from "@/components/ui/card";

@Component({
  selector: "app-example",
  imports: [BorderBeam, Card],
  template: ` <div liteCard class="relative"><span liteBorderBeam></span>…</div> `,
})
export class Example {}
