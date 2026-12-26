<script lang="ts">
  import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
</script>

<ClarifyingQuestion
  question="Which format do you want?"
  answers={["Document", "Slides", "Spreadsheet"]}
  onSend={(answers) => reply(answers)}
  onSkip={skip}
/>
