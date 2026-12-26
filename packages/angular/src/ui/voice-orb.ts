import { afterRenderEffect, booleanAttribute, Component, computed, input, numberAttribute, signal } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";
import { useAudioLevel } from "./audio-level";
import { useCalm } from "./effect-utils";

export type VoiceOrbStatus = "idle" | "listening" | "thinking" | "speaking";

const LABELS: Record<VoiceOrbStatus, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const SIZES = { sm: "size-16", md: "size-32", lg: "size-48" };

/** Seconds for one turn of the colors. */
const TURN: Record<VoiceOrbStatus, number> = { idle: 18, listening: 9, thinking: 2.5, speaking: 6 };

/** The colors inside: their token, size and place, and how much faster or slower than the others they turn. */
const CLOUDS = [
  ["bg-(--liteds-blue-600)", "inset-[-10%_25%_35%_-15%]", 1],
  ["bg-(--liteds-cyan-400)", "inset-[30%_-15%_-10%_30%]", -1.4],
  ["bg-(--liteds-blue-300)", "inset-[-15%_-10%_45%_45%]", 0.7],
  ["bg-(--liteds-cyan-200)", "inset-[50%_40%_-15%_0%]", -0.8],
] as const;

/**
 * The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice
 * while it listens or speaks, and turns fast while it thinks. With reduced motion it stands still and only the words
 * change.
 */
@Component({
  selector: "[liteVoiceOrb]",
  host: { "data-slot": "voice-orb", "[attr.data-status]": "status()", "[class]": "classes()" },
  template: `
    @let size = this.size();
    <span aria-hidden="true" [class]="cn('relative m-[12%] flex shrink-0', SIZES[size])">
      <span
        class="absolute inset-0 rounded-full bg-primary transition-[scale,opacity] duration-(--duration-fast) ease-out"
        [style]="{ scale: 1 + loud() * 0.5, opacity: 0.12 + loud() * 0.2 }"
      ></span>
      <span
        data-breath
        class="relative size-full transition-[scale] duration-(--duration-spring-snappy) ease-spring-snappy"
        [style]="{ scale: status() === 'thinking' && !still() ? 0.92 : 1 }"
      >
        <span
          class="relative block size-full overflow-hidden rounded-full bg-(--liteds-blue-500) shadow-lg transition-[scale] duration-(--duration-fast) ease-out"
          [style]="{ scale: 1 + loud() * 0.14 }"
        >
          @for (cloud of CLOUDS; track $index) {
            <span data-cloud class="absolute inset-0"
              ><span
                [class]="
                  cn(
                    'absolute rounded-full opacity-90 blur-[0.75rem]',
                    size === 'lg' && 'blur-[1.25rem]',
                    size === 'sm' && 'blur-[0.375rem]',
                    cloud[0],
                    cloud[1]
                  )
                "
              ></span
            ></span>
          }
          <!-- Light from above, and a soft edge. -->
          <span
            class="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_22%,rgb(255_255_255/0.55),transparent_45%)] shadow-[inset_0_-0.5rem_1.25rem_rgb(255_255_255/0.25)]"
          ></span>
        </span>
      </span>
    </span>
    <span role="status" [class]="cn('text-small font-medium text-fg-muted', !showLabel() && 'sr-only')">{{ l()[status()] }}</span>
  `,
})
export class VoiceOrb {
  readonly status = input<VoiceOrbStatus>("idle");
  /** 64, 128 or 192px. */
  readonly size = input<"sm" | "md" | "lg">("md");
  /** The sound of the person or of the assistant. The orb swells with it. */
  readonly stream = input<MediaStream | null>();
  /** The loudness from 0 to 1, when you measure it yourself. */
  readonly level = input(0, { transform: numberAttribute });
  /** Writes the state under the orb. Screen readers always hear it. */
  readonly showLabel = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly still = useCalm();
  protected readonly loud = signal(0);
  protected readonly active = computed(() => this.status() === "listening" || this.status() === "speaking");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex flex-col items-center gap-5", this.userClass()));
  protected readonly cn = cn;
  protected readonly SIZES = SIZES;
  protected readonly CLOUDS = CLOUDS;
  constructor() {
    useAudioLevel(
      () => (this.active() && !this.still() ? this.stream() : null),
      (value) => this.loud.set(value),
    );
    afterRenderEffect(() => {
      if (!this.stream()) this.loud.set(this.active() && !this.still() ? this.level() : 0);
    });
    const host = hostElement();
    let turns: Animation[] = [];
    afterRenderEffect(() => {
      const [still, status] = [this.still(), this.status()];
      if (still || !host.animate) {
        for (const turn of turns) turn.cancel();
        turns = [];
        return;
      }
      if (!turns.length) {
        turns = [...host.querySelectorAll("[data-cloud]")].map((cloud) =>
          cloud.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 1000, iterations: Infinity }),
        );
      }
      // Another speed goes on from where the color is now.
      turns.forEach((turn, i) => turn.updatePlaybackRate(CLOUDS[i][2] / TURN[status]));
    });
    afterRenderEffect((onCleanup) => {
      if (this.still() || this.status() !== "idle" || !host.animate) return;
      const breath = host.querySelector("[data-breath]")?.animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], {
        duration: 4000,
        iterations: Infinity,
        easing: "ease-in-out",
      });
      onCleanup(() => breath?.cancel());
    });
  }
}
