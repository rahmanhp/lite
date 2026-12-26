import { EnvelopeStrokeIcon, FileTextStrokeIcon, SparkleStrokeIcon, WrenchStrokeIcon } from "@liteds/icons-vue";
import { computed, type FunctionalComponent, h, ref, watch, watchPostEffect } from "vue";

/**
 * Working demos of the AI agent and media components, for the docs pages and the component preview. The runs are played
 * from `agentDemo` after a press on Run: no network, no microphone.
 */
/** A counter that goes from `from` to `to` after `start()`, one step every `ms`. */
export function useRun(from: number, to: number, ms: number) {
  const step = ref(from);
  const running = ref(false);
  watchPostEffect((onCleanup) => {
    if (!running.value) return;
    const next = step.value + 1;
    const timer = setTimeout(() => {
      step.value = next;
      if (next >= to) running.value = false;
    }, ms);
    onCleanup(() => clearTimeout(timer));
  });
  const start = () => {
    step.value = 0;
    running.value = true;
  };
  return computed(() => ({ step: step.value, running: running.value, start }));
}

export const Stack: FunctionalComponent = (_, { attrs, slots }) =>
  h("div", { class: ["flex w-full flex-col items-center gap-4", attrs.class ?? "max-w-120"] }, slots.default?.());
Stack.inheritAttrs = false;

/** A made-up voice: words of a different length and loudness with short pauses. */
export const speech = (t: number) => Math.max(0, Math.sin(t * 1.9)) * (0.45 + 0.35 * Math.sin(t * 11) + 0.2 * Math.sin(t * 23));

export function useSpeech(on: () => boolean) {
  const level = ref(0);
  watch(
    on,
    (speaking, _, onCleanup) => {
      if (!speaking) return;
      const start = performance.now();
      const timer = setInterval(() => (level.value = Math.max(0, Math.min(1, speech((performance.now() - start) / 1000)))), 80);
      onCleanup(() => clearInterval(timer));
    },
    { flush: "post" },
  );
  return computed(() => (on() ? level.value : 0));
}

export const STEP_ICONS = {
  form: h(FileTextStrokeIcon),
  model: h(SparkleStrokeIcon),
  tool: h(WrenchStrokeIcon),
  mail: h(EnvelopeStrokeIcon),
};

export const PHONE = "(max-width: 40rem)";

export const watchPhone = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
