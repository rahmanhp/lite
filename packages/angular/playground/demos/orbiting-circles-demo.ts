import { Component } from "@angular/core";
import {
  codeStrokeIcon,
  commandStrokeIcon,
  imageStrokeIcon,
  lightningStrokeIcon,
  starStrokeIcon,
  swatchesStrokeIcon,
  textAaStrokeIcon,
} from "@liteds/icons-angular";
import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";

const { inner, outer, label } = c.orbit;

@Component({
  selector: "app-orbiting-circles-demo",
  imports: [Icon, Item, OrbitRing, OrbitingCircles],
  host: { class: "contents" },
  template: `
    <div liteOrbitingCircles role="group" [aria-label]="label" class="max-w-80" [center]="centerContent">
      <ng-template #centerContent>
        <span class="flex size-16 items-center justify-center rounded-xl bg-primary text-primary-fg shadow-md">
          <svg [liteIcon]="commandStrokeIcon" class="size-8"></svg>
        </span>
      </ng-template>
      <ul liteOrbitRing [radius]="24" [duration]="16">
        <span
          *liteItem="inner[0]"
          role="img"
          [attr.aria-label]="inner[0]"
          class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
          ><svg [liteIcon]="swatchesStrokeIcon"></svg
        ></span>
        <span
          *liteItem="inner[1]"
          role="img"
          [attr.aria-label]="inner[1]"
          class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
          ><svg [liteIcon]="textAaStrokeIcon"></svg
        ></span>
      </ul>
      <ul liteOrbitRing [radius]="42" [duration]="30" reverse>
        <span
          *liteItem="outer[0]"
          role="img"
          [attr.aria-label]="outer[0]"
          class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
          ><svg [liteIcon]="codeStrokeIcon"></svg
        ></span>
        <span
          *liteItem="outer[1]"
          role="img"
          [attr.aria-label]="outer[1]"
          class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
          ><svg [liteIcon]="imageStrokeIcon"></svg
        ></span>
        <span
          *liteItem="outer[2]"
          role="img"
          [attr.aria-label]="outer[2]"
          class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
          ><svg [liteIcon]="starStrokeIcon"></svg
        ></span>
        <span
          *liteItem="outer[3]"
          role="img"
          [attr.aria-label]="outer[3]"
          class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
          ><svg [liteIcon]="lightningStrokeIcon"></svg
        ></span>
      </ul>
    </div>
  `,
})
export class OrbitingCirclesDemo {
  protected readonly label = label;
  protected readonly commandStrokeIcon = commandStrokeIcon;
  protected readonly swatchesStrokeIcon = swatchesStrokeIcon;
  protected readonly textAaStrokeIcon = textAaStrokeIcon;
  protected readonly codeStrokeIcon = codeStrokeIcon;
  protected readonly imageStrokeIcon = imageStrokeIcon;
  protected readonly starStrokeIcon = starStrokeIcon;
  protected readonly lightningStrokeIcon = lightningStrokeIcon;
  protected readonly inner = inner;
  protected readonly outer = outer;
}
