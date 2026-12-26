/** @jsxImportSource preact */
import { microphoneStrokeIcon, playSolidIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Toggle } from "@/components/ui/toggle/preact";
import { Transcript } from "@/components/ui/transcript/preact";
import type { TranscriptSegment } from "@/components/ui/transcript/transcript";
import { VoiceOrb } from "@/components/ui/voice-orb/preact";
import type { VoiceOrbStatus } from "@/components/ui/voice-orb/voice-orb";
import { createIcon } from "@/lib/icon";

const PlaySolidIcon = createIcon(playSolidIcon);
const MicrophoneStrokeIcon = createIcon(microphoneStrokeIcon);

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
/** A conversation by voice: the orb shows whose turn it is, the words show up under it, and the transcript stays after. */
export function VoiceAssistant() {
  const [time, setTime] = useState(0);
  const [state, setState] = useState<"idle" | "on" | "ended">("idle");
  const [muted, setMuted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { talk } = content;
  const last = talk[talk.length - 1].end;
  const on = state === "on" && time < last + 1;

  useEffect(() => {
    if (!on || muted) return;
    const timer = setInterval(() => setTime((now) => now + 0.1), 100);
    return () => clearInterval(timer);
  }, [on, muted]);

  const now = talk.find((part) => time >= part.start && time < part.end);
  const said = talk.filter((part) => part.start <= time);
  const latest = said[said.length - 1];
  const status: VoiceOrbStatus =
    state !== "on" || !on ? "idle" : now ? (now.speaker === content.person ? "listening" : "speaking") : latest.speaker === content.person ? "thinking" : "listening";
  const finished = state === "ended" || (state === "on" && !on);

  const start = () => {
    setTime(0);
    setMuted(false);
    setState("on");
  };
  return (
    <Card className="w-full max-w-120 items-center gap-6 p-6 text-center">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{finished ? content.ended(clock(Math.min(time, last))) : on ? clock(time) : content.idle}</p>
      </div>
      <VoiceOrb status={status} level={now && !muted ? loudness(time) : 0} size={finished ? "sm" : "md"} showLabel={on} />
      {on && (
        <p aria-live="polite" className="flex min-h-12 max-w-80 items-start justify-center text-small text-fg">
          {muted ? content.muted : latest?.text}
        </p>
      )}
      {finished && said.length > 0 && (
        <section aria-label={content.transcript} className="w-full">
          <Transcript segments={said} />
        </section>
      )}
      <div className="flex gap-2">
        {on ? (
          <>
            <Toggle pressed={muted} onPressedChange={setMuted}>
              {content.mute}
            </Toggle>
            <Button
              variant="danger"
              onClick={() => {
                setState("ended");
                // Start again takes the place of End: keep the focus there.
                requestAnimationFrame(() => button.current?.focus());
              }}
            >
              {content.end}
            </Button>
          </>
        ) : (
          <Button ref={button} variant={finished ? "secondary" : "primary"} onClick={start}>
            {finished ? <PlaySolidIcon aria-hidden="true" /> : <MicrophoneStrokeIcon aria-hidden="true" />}
            {finished ? content.again : content.start}
          </Button>
        )}
      </div>
    </Card>
  );
}
