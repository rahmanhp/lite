import { form, model, tool, mail } from "./icons.svelte";
export { useRun, useSpeech } from "./use-run.svelte";

export const STEP_ICONS = {
  form: form,
  model: model,
  tool: tool,
  mail: mail,
};

export const PHONE = "(max-width: 40rem)";

export const watchPhone = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
