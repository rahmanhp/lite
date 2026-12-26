import { VoiceInput } from "@/components/ui/voice-input";

{/* `level` is how loud the microphone is, from 0 to 1, such as the metering of a recorder of expo-audio */}
<VoiceInput status={status} level={level} onStart={start} onCancel={cancel} onFinish={finish} />
