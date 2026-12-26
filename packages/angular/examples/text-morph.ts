import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { TextMorph } from "@/components/ui/text-morph";

@Component({
  selector: "app-example",
  imports: [Button, TextMorph],
  template: `
    <button liteButton (click)="save()" class="min-w-24">
      <span liteTextMorph>{{ saving ? "Saving" : saved ? "Saved" : "Save" }}</span>
    </button>
  `,
})
export class Example {}
