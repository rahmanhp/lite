import { Component, signal } from "@angular/core";
import { Lightbox } from "@/components/ui/lightbox";

@Component({
  selector: "app-example",
  imports: [Lightbox],
  template: `
    <button (click)="open.set(0)">…</button>
    <lite-lightbox [(index)]="open" [images]="[{ src: '/dawn.jpg', alt: 'Hills at dawn' }]" />
  `,
})
export class Example {
  protected readonly open = signal<number | null>(null);
}
