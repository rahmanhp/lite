<script lang="ts">
  import { useSpeech } from "./live-agents";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
  import { VoiceOrb, type VoiceOrbStatus } from "@/components/ui/voice-orb";
  import { agentDemo as c } from "@/content/agent-demo";

  let status = $state<VoiceOrbStatus>("idle");
  const level = useSpeech(() => status === "listening" || status === "speaking");
</script>

<div class="flex flex-col items-center gap-8">
  <VoiceOrb {status} level={level.current} showLabel />
  <ToggleGroup
    type="single"
    value={status}
    onValueChange={(next) => next && (status = next as VoiceOrbStatus)}
    aria-label={c.voice.pick}
    class="max-w-full"
  >
    {#each Object.keys(c.voice.states) as VoiceOrbStatus[] as name (name)}
      <ToggleGroupItem value={name} class="max-sm:px-2 max-sm:text-caption">
        {c.voice.states[name]}
      </ToggleGroupItem>
    {/each}
  </ToggleGroup>
</div>
