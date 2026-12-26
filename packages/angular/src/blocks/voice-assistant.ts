import { afterRenderEffect, Component, computed, ElementRef, signal, viewChild } from "@angular/core";
import { microphoneStrokeIcon, playSolidIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { Transcript, type TranscriptSegment } from "@/components/ui/transcript";
import { VoiceOrb, type VoiceOrbStatus } from "@/components/ui/voice-orb";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  title: "Talk it through",
  idle: "Ask out loud. You can stop at any time.",
  start: "Start talking",
  again: "Start again",
  mute: "Mute",
  muted: "You are muted",
  end: "End",
  ended: (time: string) => `Ended after ${time}`,
  transcript: "What was said",
  /** The example plays this talk. Send the voice to your model here instead. */
  talk: [
    { id: "ask", speaker: "Ana", start: 0, end: 3.5, text: "What is left before we can launch on Tuesday?" },
    { id: "answer", speaker: "Assistant", start: 5, end: 10, text: "Two things: the final pictures, and a yes from Bima on the price." },
    { id: "ask-more", speaker: "Ana", start: 11, end: 13.5, text: "Remind Bima this afternoon, please." },
    { id: "answer-more", speaker: "Assistant", start: 15, end: 18.5, text: "Done. Bima gets a reminder at three." },
  ] as TranscriptSegment[],
  person: "Ana",
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** A made-up loudness for the example. Give the orb a `stream` when you have a microphone. */
const loudness = (t: number) => Math.max(0, 0.45 + 0.3 * Math.sin(t * 9) + 0.2 * Math.sin(t * 23));

const { talk } = content;

const last = talk[talk.length - 1].end;

/** A conversation by voice: the orb shows whose turn it is, the words show up under it, and the transcript stays after. */
@Component({
  selector: "app-voice-assistant",
  imports: [Button, Card, Icon, Toggle, Transcript, VoiceOrb],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-120 items-center gap-6 p-6 text-center">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">
          {{ finished() ? content.ended(clock(Math.min(time(), last))) : on() ? clock(time()) : content.idle }}
        </p>
      </div>
      <div
        liteVoiceOrb
        [status]="status()"
        [level]="now() &amp;&amp; !muted() ? loudness(time()) : 0"
        [size]="finished() ? 'sm' : 'md'"
        [showLabel]="on()"
      ></div>
      @if (on()) {
        <p aria-live="polite" class="flex min-h-12 max-w-80 items-start justify-center text-small text-fg">
          {{ muted() ? content.muted : latest()?.text }}
        </p>
      }
      @if (finished() && said().length > 0) {
        <section [attr.aria-label]="content.transcript" class="w-full">
          <div liteTranscript [segments]="said()"></div>
        </section>
      }
      <div class="flex gap-2">
        @if (on()) {
          <button liteToggle [(pressed)]="muted">{{ content.mute }}</button>
          <button liteButton variant="danger" (click)="onButtonClick()">{{ content.end }}</button>
        } @else {
          <button liteButton #buttonRef [variant]="finished() ? 'secondary' : 'primary'" (click)="start()">
            @if (finished()) {
              <svg [liteIcon]="playSolidIcon"></svg>
            } @else {
              <svg [liteIcon]="microphoneStrokeIcon"></svg>
            }
            {{ finished() ? content.again : content.start }}
          </button>
        }
      </div>
    </div>
  `,
})
export class VoiceAssistant {
  protected readonly time = signal(0);
  protected readonly state = signal<"idle" | "on" | "ended">("idle");
  protected readonly muted = signal(false);
  private readonly buttonRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("buttonRef", { read: ElementRef });
  protected readonly button = elementOf(this.buttonRef);
  protected readonly on = computed(() => this.state() === "on" && this.time() < last + 1);
  protected readonly now = computed(() => talk.find((part) => this.time() >= part.start && this.time() < part.end));
  protected readonly said = computed(() => talk.filter((part) => part.start <= this.time()));
  protected readonly latest = computed(() => this.said()[this.said().length - 1]);
  protected readonly status = computed<VoiceOrbStatus>(() => {
    if (this.state() !== "on" || !this.on()) return "idle";
    const now = this.now();
    if (now) return now.speaker === content.person ? "listening" : "speaking";
    return this.latest().speaker === content.person ? "thinking" : "listening";
  });
  protected readonly finished = computed(() => this.state() === "ended" || (this.state() === "on" && !this.on()));
  protected start() {
    this.time.set(0);
    this.muted.set(false);
    this.state.set("on");
  }
  protected onButtonClick() {
    this.state.set("ended");
    // Start again takes the place of End: keep the focus there.
    requestAnimationFrame(() => this.button()?.focus());
  }
  protected readonly content = content;
  protected readonly clock = clock;
  protected readonly Math = Math;
  protected readonly last = last;
  protected readonly loudness = loudness;
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly microphoneStrokeIcon = microphoneStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.on() || this.muted()) return;
      const timer = setInterval(() => this.time.set(this.time() + 0.1), 100);
      onCleanup(() => clearInterval(timer));
    });
  }
}
