<script lang="ts">
  import { untrack } from "svelte";
  import type { AttachmentStatus } from "@/components/ui/attachment";
  import { ModelPicker } from "@/components/ui/model-picker";
  import { type PromptFile, PromptInput } from "@/components/ui/prompt-input";
  import { chatDemo as c } from "@/content/chat-demo";

  /** Prompt Input on its own. Send turns into Stop for a moment, then the field is empty again. */
  let {
    value: initial = "",
    files: initialFiles = [],
    writing: startWriting = false,
    placeholder,
  }: {
    value?: string;
    files?: { file: keyof typeof c.files; status?: AttachmentStatus }[];
    writing?: boolean;
    placeholder?: string;
  } = $props();

  let value = $state(untrack(() => initial));
  let files = $state.raw<PromptFile[]>(
    untrack(() =>
      initialFiles.map(({ file, status }) => ({ ...c.files[file], status, progress: status === "uploading" ? 60 : undefined })),
    ),
  );
  let writing = $state(untrack(() => startWriting));
  let model = $state<string>(c.models[0].id);
  const uploading = $derived(files.some((file) => file.status === "uploading"));
</script>

<PromptInput
  bind:value
  {files}
  onFilesChange={(next) => (files = next)}
  status={writing ? "writing" : "ready"}
  onSend={() => {
    value = "";
    files = [];
    writing = true;
  }}
  onStop={() => (writing = false)}
  onVoice={() => (value = c.prompt)}
  labels={placeholder ? { placeholder } : undefined}
  message={uploading ? c.uploadHint : undefined}
  class="max-w-120"
>
  {#snippet toolbar()}
    <ModelPicker bind:value={model} models={[...c.models]} />
  {/snippet}
</PromptInput>
