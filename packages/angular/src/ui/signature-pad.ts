import { booleanAttribute, Component, computed, input, output, signal } from "@angular/core";
import { arrowCounterClockwiseStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";
import { Button } from "./button";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  mode: "How to sign",
  draw: "Draw",
  type: "Type",
  hint: "Sign here",
  name: "Your full name",
  pad: "Signature",
  signed: "Signature, signed",
  undo: "Undo",
  clear: "Clear",
};

/** The pad draws in these units and scales to any width, so a signature stays whole when the window changes. */
const WIDTH = 600;

const HEIGHT = 200;

type Point = [number, number];

/** A smooth line through the points: each one bends the curve to the middle of the next. */
function toPath(points: Point[]) {
  const [first, ...rest] = points;
  // A dot, as on an i, is a line with no length and round ends.
  if (rest.length === 0) return `M${first[0]} ${first[1]}h.1`;
  let path = `M${first[0]} ${first[1]}`;
  points.slice(1, -1).forEach(([x, y], i) => {
    const [nextX, nextY] = points[i + 2];
    path += `Q${x} ${y} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
  });
  const [x, y] = points[points.length - 1];
  return `${path}L${x} ${y}`;
}

const LETTERS = "'Snell Roundhand', 'Segoe Script', 'Brush Script MT', cursive";

const svg = (inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">${inside}</svg>`;

const safe = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const sizeOf = (name: string) => Math.min(72, 1000 / Math.max(name.length, 1));

const pointOf = (event: PointerEvent): Point => {
  const box = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
  const scale = box.width ? WIDTH / box.width : 1;
  return [Math.round((event.clientX - box.left) * scale * 10) / 10, Math.round((event.clientY - box.top) * scale * 10) / 10];
};

/**
 * A place to sign with a finger, a pen or a mouse. People who can't draw switch to Type and write their name. The
 * result is an SVG, sharp at any size.
 */
@Component({
  selector: "[liteSignaturePad]",
  imports: [Button, Icon, ToggleGroup, ToggleGroupItem],
  host: { "data-slot": "signature-pad", "[class]": "classes()", "[attr.inert]": "disabled() ? '' : null" },
  template: `
    <div class="flex h-8 items-center gap-1">
      <div
        liteToggleGroup
        type="single"
        size="sm"
        [aria-label]="l().mode"
        [value]="mode()"
        (valueChange)="onToggleGroupUpdateModelValue($any($event))"
        class="mr-auto"
      >
        <button liteToggleGroupItem value="draw">{{ l().draw }}</button>
        <button liteToggleGroupItem value="type">{{ l().type }}</button>
      </div>
      @if (mode() === "draw") {
        <button liteButton size="sm" variant="ghost" [attr.disabled]="empty() ? '' : null" (click)="replace(strokes().slice(0, -1))">
          <svg [liteIcon]="arrowCounterClockwiseStrokeIcon"></svg>{{ l().undo }}
        </button>
      }
      <button liteButton size="sm" variant="ghost" [attr.disabled]="empty() ? '' : null" (click)="onButtonClick()">{{ l().clear }}</button>
    </div>
    <div
      class="@container relative aspect-3/1 overflow-hidden rounded-lg border border-line bg-bg transition-colors select-none hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link"
    >
      <span aria-hidden="true" class="absolute inset-x-6 bottom-[22%] h-px bg-line-strong"></span>
      @if (mode() === "draw") {
        @if (empty()) {
          <span aria-hidden="true" class="pointer-events-none absolute inset-x-6 bottom-[calc(22%+0.5rem)] text-small text-fg-muted">{{
            l().hint
          }}</span>
        }
        <svg
          [attr.viewBox]="'0 0 ' + WIDTH + ' ' + HEIGHT"
          role="img"
          [attr.aria-label]="empty() ? l().pad : l().signed"
          (pointerdown)="onSvgPointerdown($event)"
          (pointermove)="onSvgPointermove($event)"
          (pointerup)="end()"
          (pointercancel)="end()"
          class="absolute inset-0 size-full cursor-crosshair touch-none"
        >
          <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="stroke-fg">
            @for (points of strokes(); track $index; let i = $index) {
              <path [attr.d]="toPath(points)"></path>
            }
          </g>
        </svg>
      } @else {
        <input
          [attr.id]="id + '-name'"
          [attr.aria-label]="l().name"
          [attr.placeholder]="l().name"
          autocomplete="name"
          maxlength="60"
          [value]="name()"
          (input)="onInputInput($event)"
          [style]="{
            fontFamily: name() ? LETTERS : undefined,
            fontSize: name() ? 'min(2.5rem, ' + sizeOf(name()) / 6 + 'cqw)' : undefined,
          }"
          class="absolute inset-x-6 bottom-[22%] h-3/5 w-[calc(100%-3rem)] bg-transparent text-center text-body text-fg outline-none placeholder:text-fg-subtle"
        />
      }
    </div>
  `,
})
export class SignaturePad {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called with the signature as an SVG, or `null` once it is empty. */
  readonly valueChange = output<string | null>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly mode = signal<"draw" | "type">("draw");
  protected readonly strokes = signal<Point[][]>([]);
  protected readonly name = signal("");
  private drawing = false;
  // Points arrive faster than the pad draws, so the handlers read and write the lines here.
  private lines: Point[][] = [];
  protected readonly empty = computed(() => (this.mode() === "draw" ? this.strokes().length === 0 : this.name().trim() === ""));
  protected sendDrawing(next: Point[][]) {
    const paths = next.map((points) => `<path d="${toPath(points)}"/>`).join("");
    this.valueChange.emit(
      next.length === 0
        ? null
        : svg(`<g fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`),
    );
  }
  protected sendName(text: string) {
    this.valueChange.emit(
      text.trim() === ""
        ? null
        : svg(
            `<text x="300" y="115" text-anchor="middle" dominant-baseline="middle" font-size="${sizeOf(text)}" font-family="${LETTERS}">${safe(text.trim())}</text>`,
          ),
    );
  }
  protected show(next: Point[][]) {
    this.lines = next;
    this.strokes.set(next);
  }
  protected replace(next: Point[][]) {
    this.show(next);
    this.sendDrawing(next);
  }
  protected end() {
    if (!this.drawing) return;
    this.drawing = false;
    this.sendDrawing(this.lines);
  }
  protected onToggleGroupUpdateModelValue(next: string) {
    if (!next) return;
    this.mode.set(next as "draw" | "type");
    if (next === "draw") this.sendDrawing(this.strokes());
    else this.sendName(this.name());
  }
  protected onButtonClick() {
    if (this.mode() === "draw") this.replace([]);
    else {
      this.name.set("");
      this.sendName("");
    }
  }
  protected onSvgPointerdown(event: PointerEvent) {
    if (event.button !== 0) return;
    (event.currentTarget as SVGSVGElement).setPointerCapture?.(event.pointerId);
    this.drawing = true;
    this.show([...this.lines, [pointOf(event)]]);
  }
  protected onSvgPointermove(event: PointerEvent) {
    if (!this.drawing) return;
    const point = pointOf(event);
    const line = this.lines[this.lines.length - 1];
    const [x, y] = line[line.length - 1];
    // Points closer than this only make the line shake.
    if (Math.hypot(point[0] - x, point[1] - y) < 3) return;
    this.show([...this.lines.slice(0, -1), [...line, point]]);
  }
  protected onInputInput(event: Event) {
    this.name.set((event.target as HTMLInputElement).value);
    this.sendName((event.target as HTMLInputElement).value);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full flex-col gap-2", this.disabled() && "pointer-events-none opacity-50", this.userClass()),
  );
  protected readonly arrowCounterClockwiseStrokeIcon = arrowCounterClockwiseStrokeIcon;
  protected readonly WIDTH = WIDTH;
  protected readonly HEIGHT = HEIGHT;
  protected readonly toPath = toPath;
  protected readonly LETTERS = LETTERS;
  protected readonly sizeOf = sizeOf;
}
