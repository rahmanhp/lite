import { Reasoning } from "@/components/ui/reasoning";
import { Text } from "@/components/ui/text";

<Reasoning status={isThinking ? "thinking" : "done"} seconds={8}>
  {steps.map((step) => (
    <Text key={step.id}>{step.text}</Text>
  ))}
</Reasoning>
