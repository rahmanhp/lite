import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { type PersonColor, personColors } from "./data-utils";

export type LiveCursor = {
  id: string;
  name: string;
  /** From 0 to 100, so a cursor is at the same place on every screen. */
  x: number;
  y: number;
  color?: PersonColor;
  /** A short message next to the cursor, in place of the name. */
  message?: string;
};

const COLORS = Object.keys(personColors) as PersonColor[];

const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;

/**
 * Shows where the others point on the same page. Put the page in it. The cursors glide between the places they get, so ten
 * updates a second look smooth. Screen readers skip them: use a Presence Bar to say who is here.
 */
@Component({
  selector: "[liteLiveCursors]",
  host: {
    "data-slot": "live-cursors",
    "(pointermove)": "onDivPointermove($event)",
    "(pointerleave)": "onMove()?.(null)",
    "[class]": "classes()",
  },
  template: `
    <ng-content />
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]">
      @for (cursor of cursors(); track cursor.id; let i = $index) {
        <div
          class="absolute inset-0 animate-fade-in transition-transform duration-(--duration-normal) ease-linear"
          [style]="{ transform: 'translate(' + cursor.x + '%, ' + cursor.y + '%)' }"
        >
          <svg
            viewBox="0 0 20 20"
            class="absolute top-0 left-0 size-5 drop-shadow-sm"
            [style]="{ fill: personColors[cursor.color ?? COLORS[i % COLORS.length]] }"
          >
            <path
              d="M2.2 1.2 17.4 8c.9.4.8 1.7-.1 2l-6 1.7-2.7 5.7c-.4.9-1.7.8-2-.2L1 2.5c-.2-.8.5-1.6 1.2-1.3Z"
              class="stroke-(--liteds-white)"
              stroke-width="1.25"
            ></path>
          </svg>
          <span
            [class]="
              cn(
                'absolute top-4 max-w-48 px-2 py-0.5 text-caption font-medium text-(--liteds-white)',
                cursor.x > 75 ? 'right-full -mr-1 rounded-lg rounded-tr-none' : 'left-4 rounded-lg rounded-tl-none',
                cursor.message ? 'w-max' : 'truncate whitespace-nowrap'
              )
            "
            [style]="{ background: personColors[cursor.color ?? COLORS[i % COLORS.length]] }"
            >{{ cursor.message ?? cursor.name }}</span
          >
        </div>
      }
    </div>
  `,
})
export class LiveCursors {
  /** The cursors of the others. */
  readonly cursors = input.required<LiveCursor[]>();
  /** Where this person points, from 0 to 100, or `null` when they leave. Send it to the others, about ten times a second. */
  readonly onMove = input<((point: { x: number; y: number } | null) => void) | undefined>();
  protected onDivPointermove(event: PointerEvent) {
    const onMove = this.onMove();
    if (!onMove) return;
    const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
    onMove({ x: round(((event.clientX - box.left) / box.width) * 100), y: round(((event.clientY - box.top) / box.height) * 100) });
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative w-full", this.userClass()));
  protected readonly personColors = personColors;
  protected readonly COLORS = COLORS;
  protected readonly cn = cn;
}
