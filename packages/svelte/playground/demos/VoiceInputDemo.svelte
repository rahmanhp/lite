<script lang="ts">
  import { useSpeech } from "./live-agents";
  import { onMount, untrack } from "svelte";
  import { VoiceInput, type VoiceInputProps } from "@/components/ui/voice-input";
  import { agentDemo as c } from "@/content/agent-demo";

  let { status: initial = "idle" }: { status?: VoiceInputProps["status"] } = $props();

  let status = $state(untrack(() => initial));
  let result = $state("");
  const level = useSpeech(() => status === "listening");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));
</script>

<div class="flex w-full max-w-100 flex-col items-center gap-4">
  <VoiceInput
    class="justify-center"
    {status}
    level={level.current}
    onStart={() => {
      result = "";
      status = "listening";
    }}
    onCancel={() => (status = "idle")}
    onFinish={() => {
      status = "processing";
      timer = setTimeout(() => {
        status = "idle";
        result = c.voice.result;
      }, 1400);
    }}
  />
  <p role="status" class="min-h-5 text-small text-fg-muted">
    {#if result}
      {c.voice.said}
      <span class="text-fg">{result}</span>
    {/if}
  </p>
</div>
