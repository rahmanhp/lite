import { Component } from "@angular/core";
import { BlurFade } from "@/components/ui/blur-fade";

@Component({
  selector: "app-example",
  imports: [BlurFade],
  template: `
    @for (feature of features; track feature.title; let i = $index) {
      <div liteBlurFade [delay]="i * 80">{{ feature.title }}</div>
    }
  `,
})
export class Example {}
