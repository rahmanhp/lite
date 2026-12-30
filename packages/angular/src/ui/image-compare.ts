import { booleanAttribute, Component, computed, input, linkedSignal, numberAttribute } from "@angular/core";
import { caretLeftRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { fill } from "./input-utils";

const LABELS = { slider: "Compare the images", before: "Before", after: "After", value: "{value}% {before}" };

const LAYER = "absolute inset-0 [&>*]:size-full [&>img]:pointer-events-none [&>img]:object-cover";

const TAG = "absolute top-3 rounded-sm bg-material-scrim px-2 py-1 text-caption font-medium text-(--liteds-white) transition-opacity";

/** Two versions of one picture on top of each other, with a line people drag to see more of one or the other. */
@Component({
  selector: "[liteImageCompare]",
  imports: [Icon, Render],
  host: { "data-slot": "image-compare", "[class]": "classes()" },
  template: `
    <div [class]="LAYER">
      <ng-container *liteRender="after(); let text">{{ text }}</ng-container>
    </div>
    <div [class]="LAYER" [style]="{ clipPath: 'inset(0 ' + (100 - at()) + '% 0 0)' }">
      <ng-container *liteRender="before(); let text">{{ text }}</ng-container>
    </div>
    @if (tags()) {
      <div aria-hidden="true">
        <span [class]="cn(TAG, 'left-3', at() < 15 && 'opacity-0')">{{ l().before }}</span>
        <span [class]="cn(TAG, 'right-3', at() > 85 && 'opacity-0')">{{ l().after }}</span>
      </div>
    }
    <span aria-hidden="true" class="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-(--liteds-white) shadow-md" [style]="{ left: at() + '%' }">
      <span
        class="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-(--liteds-white) text-(--liteds-neutral-900) shadow-md"
      >
        <svg [liteIcon]="caretLeftRightStrokeIcon" class="size-4.5"></svg>
      </span>
    </span>
    <!-- A native slider over the whole picture: mouse, touch and keys work, and a finger can still scroll the page. -->
    <input
      type="range"
      min="0"
      max="100"
      step="1"
      [value]="at()"
      [attr.aria-label]="l().slider"
      [attr.aria-valuetext]="fill(l().value, { value: at(), before: l().before })"
      (input)="at.set(Number($any($event.target).value))"
      class="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
    />
  `,
})
export class ImageCompare {
  /** The first image, on the left: an `<img>` with an `alt`, or anything of the same size. */
  readonly before = input<Content>();
  readonly after = input<Content>();
  /** Where the line starts, from 0 to 100. */
  readonly defaultPosition = input(50, { transform: numberAttribute });
  /** The names of the two sides, in the corners. */
  readonly tags = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly at = linkedSignal(() => this.defaultPosition());
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative aspect-16/9 w-full overflow-hidden rounded-lg bg-muted select-none has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
      this.userClass(),
    ),
  );
  protected readonly LAYER = LAYER;
  protected readonly cn = cn;
  protected readonly TAG = TAG;
  protected readonly caretLeftRightStrokeIcon = caretLeftRightStrokeIcon;
  protected readonly fill = fill;
  protected readonly Number = Number;
}
