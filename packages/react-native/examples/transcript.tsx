import { Transcript } from "@/components/ui/transcript";

<Transcript
  segments={[{ id: "1", speaker: "Maya", start: 0, end: 4, text: "Thanks for joining." }]}
  time={time}
  onSeek={(next) => player.seekTo(next)}
/>
