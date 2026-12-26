import { Component, input, numberAttribute } from "@angular/core";

/** Figma `Web / Aspect Ratio`: keeps media at a ratio such as 16 / 9, 4 / 3 or 1. */
@Component({
  selector: "[liteAspectRatio]",
  host: { style: "position: relative; width: 100%", "[style.padding-bottom.%]": "100 / ratio()" },
  template: `<div data-slot="aspect-ratio" style="position: absolute; top: 0; right: 0; bottom: 0; left: 0"><ng-content /></div>`,
})
export class AspectRatio {
  readonly ratio = input(1, { transform: numberAttribute });
}
