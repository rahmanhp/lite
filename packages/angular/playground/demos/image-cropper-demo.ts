import { effect, booleanAttribute, Component, computed, input, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { type CropArea, cropImage, ImageCropper } from "@/components/ui/image-cropper";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";

@Component({
  selector: "app-image-cropper-demo",
  imports: [Button, ImageCropper],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-120 flex-col items-center gap-4">
      <div liteImageCropper [src]="picture().src" [aspect]="cover() ? 16 / 9 : 1" [round]="!cover()" (cropChange)="area.set($event)"></div>
      <div class="flex min-h-16 items-center gap-4">
        <button liteButton (click)="onButtonClick()">{{ c.cropper.save }}</button>
        @if (result()) {
          <img
            [attr.src]="result()"
            [attr.alt]="c.cropper.cropped"
            [class]="cn('h-16 animate-spring-in', cover() ? 'rounded-md' : 'rounded-full')"
          />
        }
      </div>
    </div>
  `,
})
export class ImageCropperDemo {
  readonly cover = input(false, { transform: booleanAttribute });
  protected readonly area = signal<CropArea | undefined>(undefined);
  protected readonly result = signal("");
  protected readonly picture = computed(() => agentDemo.images.items[this.cover() ? 2 : 0]);
  protected onButtonClick() {
    const area = this.area();
    if (area) void cropImage(this.picture().src, area, 320).then((blob) => this.result.set(URL.createObjectURL(blob)));
  }
  protected readonly c = c;
  protected readonly cn = cn;
  constructor() {
    effect((onCleanup) => {
      const url = this.result();
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }
}
