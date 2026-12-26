import { afterRenderEffect, Component, computed, signal } from "@angular/core";
import { downloadSimpleStrokeIcon, sparkleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { type GeneratedImage, ImageGeneration } from "@/components/ui/image-generation";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icon } from "@/lib/icon";

/** Stand-ins for real pictures, drawn as SVG so the example needs no files. */
const picture = (sky: string, sun: string, hills: [string, string]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><path fill="${sky}" d="M0 0h400v400H0z"/><circle cx="270" cy="150" r="44" fill="${sun}"/><path fill="${hills[0]}" d="M0 270Q100 190 210 260T400 230V400H0Z"/><path fill="${hills[1]}" d="M0 330Q120 270 230 320T400 300V400H0Z"/></svg>`,
  )}`;

/** Example content: replace it with your own. */
const content = {
  prompt: "Describe the picture",
  example: "Quiet hills for the cover of our yearly report",
  shape: "Shape",
  shapes: { "1/1": "Square", "4/3": "Wide", "3/4": "Tall" },
  style: "Style",
  styles: { flat: "Flat", paint: "Painted", photo: "Photo" },
  create: "Create 4 pictures",
  creating: "Creating",
  stop: "Stop",
  pick: "Pick one to go on with.",
  picked: (name: string) => `Picked: ${name}`,
  more: "Make more like it",
  download: "Download",
  images: [
    { id: "dawn", alt: "Hills at dawn", src: picture("#dfeaff", "#fff5ec", ["#6c9aff", "#0833af"]) },
    { id: "noon", alt: "Hills at noon", src: picture("#ecf9ff", "#fee4cf", ["#7bd38f", "#006c2f"]) },
    { id: "dusk", alt: "Hills at dusk", src: picture("#fbcba3", "#fff4f2", ["#ff9e93", "#660005"]) },
    { id: "night", alt: "Hills at night", src: picture("#02165a", "#dfeaff", ["#0d41da", "#052482"]) },
  ] as GeneratedImage[],
};

type Shape = keyof typeof content.shapes;

/** Pictures from a description: words, shape and style on one side, four results to pick from on the other. */
@Component({
  selector: "app-image-studio",
  imports: [Button, Icon, ImageGeneration, Label, Textarea, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-220 @container">
      <div class="grid gap-6 rounded-lg border border-line bg-bg p-4 @min-[34rem]:grid-cols-[14rem_1fr] sm:p-6">
        <form class="flex flex-col gap-5" (submit)="onFormSubmit($event)">
          <div class="flex flex-col gap-1.5">
            <label liteLabel for="image-studio-prompt">{{ content.prompt }}</label>
            <textarea liteTextarea [(value)]="prompt" id="image-studio-prompt" [rows]="4" required></textarea>
          </div>
          <div class="flex flex-col items-start gap-1.5">
            <p id="image-studio-shape" class="text-small font-medium">{{ content.shape }}</p>
            <div
              liteToggleGroup
              type="single"
              size="sm"
              aria-labelledby="image-studio-shape"
              [value]="shape()"
              [disabled]="creating()"
              (valueChange)="$event ? shape.set($any($event)) : null"
            >
              @for (item of Object.entries(content.shapes); track item[0]) {
                @let value = item[0]; @let label = item[1];
                <button liteToggleGroupItem [value]="value">{{ label }}</button>
              }
            </div>
          </div>
          <div class="flex flex-col items-start gap-1.5">
            <p id="image-studio-style" class="text-small font-medium">{{ content.style }}</p>
            <div
              liteToggleGroup
              type="single"
              size="sm"
              aria-labelledby="image-studio-style"
              [value]="style()"
              [disabled]="creating()"
              (valueChange)="$event ? style.set($any($event)) : null"
            >
              @for (item of Object.entries(content.styles); track item[0]) {
                @let value = item[0]; @let label = item[1];
                <button liteToggleGroupItem [value]="value">{{ label }}</button>
              }
            </div>
          </div>
          <button liteButton type="submit" [variant]="creating() ? 'secondary' : 'primary'">
            @if (!creating()) {
              <svg [liteIcon]="sparkleStrokeIcon"></svg>
            }
            {{ creating() ? content.stop : content.create }}
          </button>
        </form>
        <div class="flex min-w-0 flex-col gap-4">
          <figure liteImageGeneration [images]="images()" [ratio]="shape()" [(value)]="chosen" [selectable]="!creating()"></figure>
          <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
            @let chosenPicture = pick();
            <p role="status" class="text-small text-fg-muted">
              {{ creating() ? content.creating : chosenPicture ? content.picked(chosenPicture.alt) : content.pick }}
            </p>
            @if (chosenPicture && !creating()) {
              <div class="flex flex-wrap gap-2">
                <button liteButton size="sm" variant="secondary" (click)="create()">{{ content.more }}</button>
                <a liteButton size="sm" [attr.href]="chosenPicture.src" [attr.download]="chosenPicture.id + '.svg'">
                  <svg [liteIcon]="downloadSimpleStrokeIcon"></svg>{{ content.download }}</a
                >
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ImageStudio {
  protected readonly prompt = signal(content.example);
  protected readonly shape = signal<Shape>("1/1");
  protected readonly style = signal("flat");
  protected readonly chosen = signal<string | undefined>(undefined);
  // How far the pictures are: 100 and up is done. The example plays it; use the progress of your model instead.
  protected readonly progress = signal(160);
  protected readonly creating = computed(() => this.progress() < 160);
  protected create() {
    this.chosen.set(undefined);
    this.progress.set(0);
  }
  protected readonly images = computed(() =>
    content.images.map((image, i): GeneratedImage => {
      const done = this.progress() - i * 20;
      if (done >= 100) return { ...image, status: "done" };
      return { ...image, status: done > 0 ? "creating" : "waiting", progress: Math.max(0, done), src: done > 20 ? image.src : undefined };
    }),
  );
  protected readonly pick = computed(() => content.images.find((image) => image.id === this.chosen()));
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (this.creating()) this.progress.set(160);
    else this.create();
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly downloadSimpleStrokeIcon = downloadSimpleStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.creating()) return;
      const next = this.progress() + 4;
      const timer = setTimeout(() => this.progress.set(next), 100);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
