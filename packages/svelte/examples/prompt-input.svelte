<script lang="ts">
  import { ModelPicker } from "@/components/ui/model-picker";
  import { PromptInput } from "@/components/ui/prompt-input";
</script>

<PromptInput
  bind:value={text}
  {files}
  onFilesChange={(next) => (files = next)}
  status={isWriting ? "writing" : "ready"}
  onSend={send}
  onStop={stop}
>
  {#snippet toolbar()}
    <ModelPicker bind:value={model} {models} />
  {/snippet}
</PromptInput>
