import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { magnifyingMinusStrokeIcon, magnifyingPlusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, range, watch } from "@/lib/reactive";
import { Slider } from "./slider";

const LABELS = {
  picture: "Picture to crop. Drag it, or move it with the arrow keys.",
  zoom: "Zoom",
};

/** The part of the picture inside the frame, in pixels of the picture itself. */
export type CropArea = { x: number; y: number; width: number; height: number };

type View = { x: number; y: number; zoom: number };

/** The crop for a view: its middle (0 to 1 of the picture) and its zoom, kept inside the picture. */
function areaOf(size: { width: number; height: number }, aspect: number, view: View): CropArea {
  const width = Math.min(size.width, size.height * aspect) / view.zoom;
  const height = width / aspect;
  const keep = (middle: number, full: number, part: number) => Math.max(0, Math.min(full - part, middle * full - part / 2));
  return { x: keep(view.x, size.width, width), y: keep(view.y, size.height, height), width, height };
}

/** Cuts `area` out of a picture as a new file, `width` pixels wide. A picture from another site needs CORS. */
export async function cropImage(src: string, area: CropArea, width = Math.round(area.width), type = "image/png"): Promise<Blob> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * area.height) / area.width);
  canvas.getContext("2d")?.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be cropped."))), type),
  );
}

const fingers = new Map<number, { x: number; y: number }>();

/**
 * Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, zoom with the slider,
 * the wheel or two fingers. The picture always fills the frame.
 */
@Component({
  selector: "[liteImageCropper]",
  imports: [Icon, Slider],
  host: { "[attr.src]": "null", "data-slot": "image-cropper", "[class]": "classes()" },
  template: `
    @let area = this.area();
    @let size = this.size();
    <div
      #stageRef
      role="group"
      [attr.aria-label]="l().picture"
      tabindex="0"
      (wheel)="$event.preventDefault(); onWheel($event)"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
      (keydown)="onKeyDown($event)"
      [class]="
        cn(
          'relative flex h-72 touch-none items-center justify-center overflow-hidden rounded-lg border border-line bg-muted p-6 select-none',
          moving() ? 'cursor-grabbing' : 'cursor-grab'
        )
      "
    >
      <div #frameRef class="relative" [style]="{ aspectRatio: aspect(), width: 'min(100%, calc(15rem * ' + aspect() + '))' }">
        <img
          #pictureRef
          [attr.src]="src()"
          alt=""
          [attr.draggable]="false"
          (load)="load()"
          [class]="cn('absolute max-w-none', !area && 'invisible')"
          [style]="
            area && size
              ? {
                  width: (size.width / area.width) * 100 + '%',
                  height: (size.height / area.height) * 100 + '%',
                  left: (-area.x / area.width) * 100 + '%',
                  top: (-area.y / area.height) * 100 + '%',
                }
              : undefined
          "
        />
        <div
          aria-hidden="true"
          [class]="
            cn(
              'absolute inset-0 grid grid-cols-3 overflow-hidden shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-primary-fg',
              round() ? 'rounded-full' : 'rounded-sm'
            )
          "
        >
          <!-- Lines in thirds while the picture moves, to line things up. -->
          @for (_ of range(9); track $index; let i = $index) {
            <span
              [class]="
                cn(
                  'border-primary-fg/60 transition-opacity',
                  i % 3 < 2 && 'border-r',
                  i < 6 && 'border-b',
                  moving() ? 'opacity-100' : 'opacity-0'
                )
              "
            ></span>
          }
        </div>
      </div>
    </div>
    <div class="flex items-center gap-3 text-fg-muted">
      <svg [liteIcon]="magnifyingMinusStrokeIcon" class="size-4 shrink-0"></svg>
      <span
        liteSlider
        [thumbLabels]="[l().zoom]"
        [min]="1"
        [max]="maxZoom()"
        [step]="0.01"
        [value]="[view().zoom]"
        (valueChange)="onSliderUpdateModelValue($event)"
      ></span>
      <svg [liteIcon]="magnifyingPlusStrokeIcon" class="size-4 shrink-0"></svg>
    </div>
  `,
})
export class ImageCropper {
  readonly src = input.required<string>();
  /** Width divided by height: 1 for a square, 16 / 9 for a cover. */
  readonly aspect = input(1, { transform: numberAttribute });
  /** A round frame, for profile pictures. The crop itself is still a square. */
  readonly round = input(false, { transform: booleanAttribute });
  readonly maxZoom = input(4, { transform: numberAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  /** The crop, when the picture loads and after every change. Pass it to `cropImage`. */
  readonly cropChange = output<CropArea>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly size = signal<{ width: number; height: number } | null>(null);
  protected readonly view = signal<View>({ x: 0.5, y: 0.5, zoom: 1 });
  protected readonly moving = signal(false);
  private readonly stageRef = viewChild<unknown, ElementRef<HTMLDivElement>>("stageRef", { read: ElementRef });
  protected readonly stage = elementOf(this.stageRef);
  private readonly frameRef = viewChild<unknown, ElementRef<HTMLDivElement>>("frameRef", { read: ElementRef });
  protected readonly frame = elementOf(this.frameRef);
  private readonly pictureRef = viewChild<unknown, ElementRef<HTMLImageElement>>("pictureRef", { read: ElementRef });
  protected readonly picture = elementOf(this.pictureRef);
  protected readonly area = computed(() => {
    const size = this.size();
    return size && areaOf(size, this.aspect(), this.view());
  });
  // A picture that came with the page may have loaded before Angular was ready.
  protected load() {
    const image = this.picture();
    if (image?.naturalWidth) this.size.set({ width: image.naturalWidth, height: image.naturalHeight });
  }
  protected zoomTo(zoom: number) {
    this.view.set({ ...this.view(), zoom: Math.max(1, Math.min(this.maxZoom(), zoom)) });
  }
  /** Moves the picture by pixels on the screen. */
  protected move(dx: number, dy: number) {
    const width = this.frame()?.offsetWidth;
    const picture = this.size();
    if (!picture || !width) return;
    const now = this.view();
    const from = areaOf(picture, this.aspect(), now);
    const scale = from.width / width;
    const next = areaOf(picture, this.aspect(), {
      ...now,
      x: (from.x + from.width / 2 - dx * scale) / picture.width,
      y: (from.y + from.height / 2 - dy * scale) / picture.height,
    });
    this.view.set({ ...now, x: (next.x + next.width / 2) / picture.width, y: (next.y + next.height / 2) / picture.height });
  }
  protected onWheel(event: WheelEvent) {
    return this.zoomTo(this.view().zoom * Math.exp(-event.deltaY / 400));
  }
  protected onPointerDown(event: PointerEvent) {
    (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.moving.set(true);
  }
  protected onPointerMove(event: PointerEvent) {
    const before = fingers.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1];
    fingers.set(event.pointerId, now);
    if (!other) return this.move(now.x - before.x, now.y - before.y);
    const apart = (point: { x: number; y: number }) => Math.hypot(point.x - other.x, point.y - other.y) || 1;
    this.zoomTo((this.view().zoom * apart(now)) / apart(before));
  }
  protected onPointerUp(event: PointerEvent) {
    fingers.delete(event.pointerId);
    this.moving.set(fingers.size > 0);
  }
  protected onKeyDown(event: KeyboardEvent) {
    const step = event.shiftKey ? 40 : 10;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => this.move(-step, 0),
      ArrowRight: () => this.move(step, 0),
      ArrowUp: () => this.move(0, -step),
      ArrowDown: () => this.move(0, step),
      "+": () => this.zoomTo(this.view().zoom + 0.1),
      "=": () => this.zoomTo(this.view().zoom + 0.1),
      "-": () => this.zoomTo(this.view().zoom - 0.1),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]();
  }
  protected onSliderUpdateModelValue([zoom]: number[]) {
    this.zoomTo(zoom);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-4", this.userClass()));
  protected readonly cn = cn;
  protected readonly range = range;
  protected readonly magnifyingMinusStrokeIcon = magnifyingMinusStrokeIcon;
  protected readonly magnifyingPlusStrokeIcon = magnifyingPlusStrokeIcon;
  constructor() {
    watch(this.area, (now) => {
      if (now) this.cropChange.emit(now);
    });
    afterNextRender(() => {
      if (this.picture()?.complete) this.load();
    });
  }
}
