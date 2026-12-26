import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

/** Shared parts of the data and collaboration components: colors for kinds of things, the drag handle, days and media time. */
export type DataTone = "neutral" | "blue" | "green" | "amber" | "red" | "cyan";

/** Text on its quiet background, for events, bars and icons. */
export const toneSoft: Record<DataTone, string> = {
  neutral: "bg-muted text-fg",
  blue: "bg-primary-subtle text-link",
  green: "bg-success-subtle text-success",
  amber: "bg-warning-subtle text-warning",
  red: "bg-danger-subtle text-danger",
  cyan: "bg-info-subtle text-info",
};

/** The color itself, for dots, edges and bars without text. */
export const toneSolid: Record<DataTone, string> = {
  neutral: "bg-fg-muted",
  blue: "bg-link",
  green: "bg-success",
  amber: "bg-warning",
  red: "bg-danger",
  cyan: "bg-info",
};

/** Colors that tell people apart. The same in Light and Dark, and dark enough for white text. */
export const personColors = {
  blue: "var(--liteds-blue-600)",
  green: "var(--liteds-green-700)",
  amber: "var(--liteds-amber-700)",
  red: "var(--liteds-red-600)",
  cyan: "var(--liteds-cyan-700)",
  neutral: "var(--liteds-neutral-600)",
} as const;

export type PersonColor = keyof typeof personColors;

/** The spoken text of a drag, for screen readers. */
export const DRAG_LABELS = {
  drag: "Move {name}",
  help: "Press Space to pick it up, the arrow keys to move it, Space to drop it and Escape to put it back.",
  picked: "{name} picked up, at position {position} of {total}.",
  moved: "{name} is at position {position} of {total}.",
  dropped: "{name} dropped at position {position} of {total}.",
  cancelled: "{name} is back where it was.",
};

/** "2026-12-25" of a day in the local time zone. */
export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** "2026-12-25" as midnight here (`new Date` would read it as UTC), "2026-12-25T09:30" as that time here. */
export function parseLocal(text: string) {
  const [year, month, day, hour = 0, minute = 0] = text.split(/[-T:]/).map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Whole days from one day to another; days with a clock change count as one. */
export const daysBetween = (from: Date, to: Date) =>
  Math.round(
    (Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86_400_000,
  );

/** The first day of the week a day is in. */
export const startOfWeek = (date: Date, weekStartsOn: 0 | 1) => addDays(date, -((date.getDay() - weekStartsOn + 7) % 7));

/** Node and browsers write different thin spaces in dates ("9 AM", "14 – 20"): plain ones match on both. */
export const THIN_SPACES = /[\u2009\u202f]/g;

/** Seconds as "3:05" or "1:02:09". */
export function clock(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(s % 60).padStart(2, "0")}`;
}

/** Six dots: hold it to move the row or the card. */
@Component({
  selector: "[liteDragHandle]",
  host: { type: "button", "[class]": "classes()" },
  template: `
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" class="size-4">
      @for (y of [3.5, 8, 12.5]; track y) {
        @for (x of [5.5, 10.5]; track x) {
          <circle [attr.cx]="x" [attr.cy]="y" r="1.25"></circle>
        }
      }
    </svg>
  `,
})
export class DragHandle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg active:cursor-grabbing",
      this.userClass(),
    ),
  );
}
