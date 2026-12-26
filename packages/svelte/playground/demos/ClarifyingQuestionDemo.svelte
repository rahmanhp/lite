<script lang="ts">
  import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
  import { chatDemo as c } from "@/content/chat-demo";

  let { multiple = false }: { multiple?: boolean } = $props();

  const { question, answers, questionSeveral, answersSeveral } = c.clarifying;
</script>

<ClarifyingQuestion
  question={multiple ? questionSeveral : question}
  answers={[...(multiple ? answersSeveral : answers)]}
  {multiple}
  onSkip={() => undefined}
/>
