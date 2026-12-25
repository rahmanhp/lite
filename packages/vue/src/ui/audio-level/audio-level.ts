import { type MaybeRefOrGetter, toValue, watchPostEffect } from "vue";

/**
 * How loud a sound is right now, from 0 to 1, about 60 times a second. Pass the stream of a microphone
 * (`getUserMedia`) or of a call; `onLevel` runs outside Vue, so nothing renders on every frame.
 */
export function useAudioLevel(source: MaybeRefOrGetter<MediaStream | null | undefined>, onLevel: (level: number) => void) {
  watchPostEffect((onCleanup) => {
    const stream = toValue(source);
    if (!stream || typeof AudioContext === "undefined" || stream.getAudioTracks().length === 0) return;
    const context = new AudioContext();
    const input = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    input.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;
    const read = () => {
      analyser.getFloatTimeDomainData(samples);
      const loudness = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      // Speech is quiet as a number (about 0.02 to 0.2): this spreads it over the whole range.
      onLevel(Math.min(1, Math.sqrt(loudness * 4)));
      frame = requestAnimationFrame(read);
    };
    frame = requestAnimationFrame(read);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      input.disconnect();
      void context.close();
      onLevel(0);
    });
  });
}
