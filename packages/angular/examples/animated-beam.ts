import { Component, ElementRef, viewChild } from "@angular/core";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { elementOf } from "@/lib/reactive";

@Component({
  selector: "app-example",
  imports: [AnimatedBeam],
  template: `
    <div #boxRef class="relative flex justify-between">
      <div #filesRef class="relative z-10 …">…</div>
      <div #appRef class="relative z-10 …">…</div>
      <svg liteAnimatedBeam [container]="box()" [from]="files()" [to]="app()" [curve]="40"></svg>
    </div>
  `,
})
export class Example {
  private readonly boxRef = viewChild<unknown, ElementRef<HTMLDivElement>>("boxRef", { read: ElementRef });
  protected readonly box = elementOf(this.boxRef);
  private readonly filesRef = viewChild<unknown, ElementRef<HTMLDivElement>>("filesRef", { read: ElementRef });
  protected readonly files = elementOf(this.filesRef);
  private readonly appRef = viewChild<unknown, ElementRef<HTMLDivElement>>("appRef", { read: ElementRef });
  protected readonly app = elementOf(this.appRef);
}
