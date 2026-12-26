import { ClarifyingQuestion } from "@/components/ui/clarifying-question";

<ClarifyingQuestion
  question="Which format do you want?"
  answers={["Document", "Slides", "Spreadsheet"]}
  onSend={(answers) => reply(answers)}
  onSkip={skip}
/>
