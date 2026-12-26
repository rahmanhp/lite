import { ModelPicker } from "@/components/ui/model-picker";
import { PromptInput } from "@/components/ui/prompt-input";

<PromptInput
  value={text}
  onValueChange={setText}
  files={files}
  onFilesChange={setFiles}
  status={isWriting ? "writing" : "ready"}
  onSend={send}
  onStop={stop}
  toolbar={<ModelPicker models={models} value={model} onValueChange={setModel} />}
/>
