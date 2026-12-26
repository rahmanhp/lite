import { Component, signal } from "@angular/core";
import { type CropArea, cropImage, ImageCropper } from "@/components/ui/image-cropper";
import { Button } from "@/components/ui/button";

@Component({
  selector: "app-example",
  imports: [Button, ImageCropper],
  template: `
    <div liteImageCropper [src]="src" round (cropChange)="area.set($event)"></div>
    <button liteButton (click)="save()">Use this photo</button>
  `,
})
export class Example {
  protected readonly area = signal<CropArea | undefined>(undefined);
  protected async save() {
    const area = this.area();
    if (area) upload(await cropImage(src, area, 512));
  }
}
