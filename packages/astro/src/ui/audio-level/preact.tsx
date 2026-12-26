/** @jsxImportSource preact */
import { useEffect, useRef } from "preact/compat";

/**
 * How loud a sound is right now, from 0 to 1, about 60 times a second. Pass the stream of a microphone
 * (`getUserMedia`) or of a call; `onLevel` runs outside React, so nothing renders on every frame.
 */
export function useAudioLevel(stream: MediaStream | null | undefined, onLevel: (level: number) => void) {
  const callback = useRef(onLevel);
  useEffect(() => {
    callback.current = onLevel;
  });
  useEffect(() => {
    if (!stream || typeof AudioContext === "undefined" || stream.getAudioTracks().length === 0) return;
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;
    const read = () => {
      analyser.getFloatTimeDomainData(samples);
      const loudness = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      // Speech is quiet as a number (about 0.02 to 0.2): this spreads it over the whole range.
      callback.current(Math.min(1, Math.sqrt(loudness * 4)));
      frame = requestAnimationFrame(read);
    };
    frame = requestAnimationFrame(read);
    return () => {
      cancelAnimationFrame(frame);
      source.disconnect();
      void context.close();
      callback.current(0);
    };
  }, [stream]);
}
