<script lang="ts">
  import { VoiceInput } from "@/components/ui/voice-input";

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      status = "listening";
    } catch {
      status = "error";
    }
  }
</script>

<VoiceInput {status} {stream} onStart={start} onCancel={cancel} onFinish={finish} />
