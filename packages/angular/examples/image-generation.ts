import { Component } from "@angular/core";
import { ImageGeneration } from "@/components/ui/image-generation";

@Component({
  selector: "app-example",
  imports: [ImageGeneration],
  template: `
    <figure
      liteImageGeneration
      [(value)]="chosen"
      prompt="Quiet hills at dawn"
      [images]="[
        { id: '1', status: 'creating', progress: 45, src: rough, alt: 'Hills at dawn' },
        { id: '2', status: 'waiting', alt: 'Hills at noon' },
      ]"
      [onRetry]="retry"
    ></figure>
  `,
})
export class Example {}
